import { ClientSession, ObjectId } from 'mongodb';
import { withTransaction } from '../../config/database.js';
import { AppError } from '../../constants/messages.js';
import { BOOKING_TRANSITIONS, BookingStatus, PricingModel } from '../../constants/roles.js';
import { calculateBasisPoints } from '../../helpers/money.helper.js';
import { parseObjectId, tryParseObjectId } from '../../helpers/objectId.helper.js';
import { getPagination, paginatedResult } from '../../helpers/pagination.helper.js';
import { generateCode } from '../../helpers/slug.helper.js';
import { AuthContext } from '../../middlewares/auth.middleware.js';
import { assertEventAccess } from '../../middlewares/policy.middleware.js';
import { col } from '../../models/collections.js';
import { BookingDoc } from '../../models/types.js';
import { recordAuditLog } from '../common/audit.service.js';
import { createNotification } from '../common/notification.service.js';

export function formatSlotDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export async function createBookingWithAtomicSlotLock(params: {
  session: ClientSession;
  bookingId: ObjectId;
  eventId: ObjectId;
  customerUserId: ObjectId;
  customerOrganizationId?: ObjectId | null;
  vendorId: ObjectId;
  vendorOrganizationId: ObjectId;
  serviceId: ObjectId;
  packageId?: ObjectId | null;
  quotationId?: ObjectId | null;
  bookingSource: 'direct' | 'quotation';
  eventDate: Date;
  startTime: string;
  endTime: string;
  guestCount: number;
  venue: string;
  eventDetails: string;
  priceSnapshot: BookingDoc['price_snapshot'];
  termsSnapshot: BookingDoc['terms_snapshot'];
  commissionRateBps: number;
  initialStatus: BookingStatus;
  idempotencyKey?: string;
  actorId: ObjectId;
  vendorOwnerUserId: ObjectId;
  vendorDisplayName: string;
}) {
  const now = new Date();
  const slotDate = formatSlotDate(params.eventDate);

  // Clean up any expired tentative reservations on the same vendor+date inside this transaction
  await col('availability_slots').deleteMany(
    {
      vendor_id: params.vendorId,
      slot_date: slotDate,
      resource_id: null,
      status: 'tentative_reservation',
      expires_at: { $lte: now },
    },
    { session: params.session }
  );

  // Check if any active slot blocks or confirms this date before insertion
  const blockingSlot = await col('availability_slots').findOne(
    {
      vendor_id: params.vendorId,
      slot_date: slotDate,
      resource_id: null,
      status: { $in: ['confirmed', 'tentative_reservation', 'unavailable', 'personal_blocked'] },
    },
    { session: params.session }
  );
  if (blockingSlot) {
    throw AppError.conflict(`Vendor slot on ${slotDate} is already reserved (${blockingSlot.status})`);
  }

  const slotStartAt = new Date(`${slotDate}T00:00:00.000Z`);
  const slotEndAt = new Date(`${slotDate}T23:59:59.000Z`);

  try {
    await col('availability_slots').insertOne(
      {
        _id: new ObjectId(),
        vendor_id: params.vendorId,
        service_id: params.serviceId,
        resource_id: null,
        slot_date: slotDate,
        start_at: slotStartAt,
        end_at: slotEndAt,
        status: 'tentative_reservation',
        reservation_id: params.bookingId.toHexString(),
        booking_id: params.bookingId,
        expires_at: new Date(now.getTime() + 45 * 60 * 1000),
        created_at: now,
        updated_at: now,
      },
      { session: params.session }
    );
  } catch (err: any) {
    if (err?.code === 11000) {
      throw AppError.conflict(`Vendor date ${slotDate} was just booked by another customer`);
    }
    throw err;
  }

  const totalPaise = params.priceSnapshot.total_paise;
  const commissionPaise = calculateBasisPoints(totalPaise, params.commissionRateBps);
  const vendorNetPayablePaise = Math.max(0, totalPaise - commissionPaise);

  const bookingDoc: BookingDoc = {
    _id: params.bookingId,
    booking_number: generateCode('BK'),
    event_id: params.eventId,
    customer_user_id: params.customerUserId,
    customer_organization_id: params.customerOrganizationId ?? null,
    vendor_id: params.vendorId,
    vendor_organization_id: params.vendorOrganizationId,
    service_id: params.serviceId,
    package_id: params.packageId ?? null,
    quotation_id: params.quotationId ?? null,
    booking_source: params.bookingSource,
    event_date: params.eventDate,
    start_time: params.startTime,
    end_time: params.endTime,
    guest_count: params.guestCount,
    venue: params.venue,
    event_details: params.eventDetails,
    price_snapshot: params.priceSnapshot,
    terms_snapshot: params.termsSnapshot,
    payment_summary: {
      currency: 'INR',
      total_paise: totalPaise,
      paid_paise: 0,
      refunded_paise: 0,
      balance_paise: totalPaise,
      commission_rate_bps: params.commissionRateBps,
      commission_paise: commissionPaise,
      vendor_net_payable_paise: vendorNetPayablePaise,
    },
    booking_status: params.initialStatus,
    booking_checklist: [
      { id: 'chk-1', label: 'Venue inspection and setup coordination', done: false },
      { id: 'chk-2', label: 'Deliverables and final schedule sign-off', done: false },
    ],
    idempotency_key: params.idempotencyKey ?? null,
    created_at: now,
    updated_at: now,
  };

  await col('bookings').insertOne(bookingDoc, { session: params.session });
  await col('booking_status_history').insertOne(
    {
      _id: new ObjectId(),
      booking_id: params.bookingId,
      previous_status: null,
      new_status: params.initialStatus,
      changed_by: params.actorId,
      reason: params.bookingSource === 'quotation' ? 'Created from accepted quotation' : 'Direct booking initiated',
      created_at: now,
    },
    { session: params.session }
  );

  await createNotification({
    userId: params.vendorOwnerUserId,
    type: 'booking_requested',
    title: `New booking ${bookingDoc.booking_number}`,
    message: `${params.vendorDisplayName} received a booking for ${slotDate}.`,
    referenceType: 'booking',
    referenceId: params.bookingId,
  });

  return bookingDoc;
}

export async function createDirectBooking(
  auth: AuthContext,
  input: {
    event_id: string;
    vendor_id: string;
    service_id: string;
    package_id?: string | null;
    event_date: string;
    start_time: string;
    end_time: string;
    guest_count: number;
    venue: string;
    event_details: string;
    idempotency_key?: string;
  }
) {
  if (input.idempotency_key) {
    const existingByKey = await col('bookings').findOne({
      customer_user_id: auth.userId,
      idempotency_key: input.idempotency_key,
    });
    if (existingByKey) return existingByKey;
  }

  const eventId = parseObjectId(input.event_id, 'event_id');
  const event = await assertEventAccess(auth, eventId);
  const vendorId = parseObjectId(input.vendor_id, 'vendor_id');
  const serviceId = parseObjectId(input.service_id, 'service_id');
  const packageId = tryParseObjectId(input.package_id);

  const vendor = await col('vendor_profiles').findOne({
    _id: vendorId,
    verification_status: 'approved',
    status: 'active',
  });
  if (!vendor) throw AppError.badRequest('Selected vendor is not approved or active');
  if (!vendor.direct_booking_enabled) {
    throw AppError.badRequest('This vendor accepts quotation-based bookings only');
  }

  const service = await col('vendor_services').findOne({ _id: serviceId, vendor_id: vendor._id, status: 'active' });
  if (!service) throw AppError.notFound('Selected service does not belong to vendor or is inactive');

  const pkg = packageId
    ? await col('service_packages').findOne({ _id: packageId, service_id: service._id, status: 'active' })
    : null;
  if (packageId && !pkg) throw AppError.notFound('Selected package not found for this service');

  const category = await col('categories').findOne({ _id: service.category_id });
  const commissionRateBps = category?.default_commission_bps ?? 1000;

  const basePricePaise = pkg ? pkg.price_paise : service.base_price_paise;
  const taxRateBps = pkg ? pkg.tax_rate_bps : service.tax_rate_bps;
  const taxPaise = calculateBasisPoints(basePricePaise, taxRateBps);
  const totalPaise = basePricePaise + taxPaise;
  const advanceRequiredPaise = calculateBasisPoints(totalPaise, 3000); // 30% booking confirmation advance

  const bookingId = new ObjectId();
  const parsedDate = new Date(input.event_date);
  if (Number.isNaN(parsedDate.getTime())) {
    throw AppError.badRequest('Invalid event_date');
  }

  return withTransaction((session) =>
    createBookingWithAtomicSlotLock({
      session,
      bookingId,
      eventId: event._id,
      customerUserId: auth.userId,
      customerOrganizationId: event.customer_organization_id,
      vendorId: vendor._id,
      vendorOrganizationId: vendor.organization_id,
      serviceId: service._id,
      packageId: pkg?._id ?? null,
      quotationId: null,
      bookingSource: 'direct',
      eventDate: parsedDate,
      startTime: input.start_time,
      endTime: input.end_time,
      guestCount: input.guest_count,
      venue: input.venue,
      eventDetails: input.event_details,
      priceSnapshot: {
        base_price_paise: basePricePaise,
        tax_rate_bps: taxRateBps,
        tax_paise: taxPaise,
        discount_paise: 0,
        total_paise: totalPaise,
        advance_required_paise: advanceRequiredPaise,
        pricing_model: (pkg?.pricing_unit ?? service.pricing_model) as PricingModel,
        package_name: pkg?.package_name ?? service.title,
        service_title: service.title,
      },
      termsSnapshot: {
        inclusions: pkg?.inclusions ?? [service.description],
        exclusions: pkg?.exclusions ?? [],
        deliverables: pkg?.deliverables ?? [],
        terms: pkg?.terms ?? service.pricing_disclosures ?? 'Standard Sarthak event booking terms apply.',
        cancellation_policy: 'Refund tiers calculated as per days prior to event date.',
      },
      commissionRateBps,
      initialStatus: 'awaiting_vendor',
      idempotencyKey: input.idempotency_key,
      actorId: auth.userId,
      vendorOwnerUserId: vendor.owner_user_id,
      vendorDisplayName: vendor.display_name,
    })
  );
}

export async function listUserBookings(
  auth: AuthContext,
  query: { status?: BookingStatus; event_id?: string; page?: number; limit?: number }
) {
  const { page, limit, skip } = getPagination(query);
  const memberships = await col('organization_members').find({ user_id: auth.userId, status: 'active' }).toArray();
  const orgIds = memberships.map((m) => m.organization_id);
  const ownedVendors = await col('vendor_profiles')
    .find({ $or: [{ owner_user_id: auth.userId }, { organization_id: { $in: orgIds } }] })
    .toArray();
  const vendorIds = ownedVendors.map((v) => v._id);

  const filter: Record<string, unknown> = {
    $or: [
      { customer_user_id: auth.userId },
      ...(orgIds.length ? [{ customer_organization_id: { $in: orgIds } }] : []),
      ...(vendorIds.length ? [{ vendor_id: { $in: vendorIds } }] : []),
    ],
  };
  if (query.status) filter.booking_status = query.status;
  if (query.event_id && ObjectId.isValid(query.event_id)) {
    filter.event_id = new ObjectId(query.event_id);
  }

  const [bookings, total] = await Promise.all([
    col('bookings').find(filter).sort({ created_at: -1 }).skip(skip).limit(limit).toArray(),
    col('bookings').countDocuments(filter),
  ]);

  const allVendorIds = Array.from(new Set(bookings.map((b) => b.vendor_id.toHexString()))).map((id) => new ObjectId(id));
  const vendors = allVendorIds.length
    ? await col('vendor_profiles').find({ _id: { $in: allVendorIds } }).toArray()
    : [];

  return paginatedResult(
    bookings.map((b) => ({
      ...b,
      vendor_name: vendors.find((v) => v._id.equals(b.vendor_id))?.display_name ?? 'Vendor',
    })),
    total,
    page,
    limit
  );
}

export async function getBookingDetail(booking: BookingDoc) {
  const [vendor, event, history, payments, staffAssignments, tasks, review] = await Promise.all([
    col('vendor_profiles').findOne({ _id: booking.vendor_id }),
    col('events').findOne({ _id: booking.event_id }),
    col('booking_status_history').find({ booking_id: booking._id }).sort({ created_at: 1 }).toArray(),
    col('payments').find({ booking_id: booking._id }).sort({ created_at: -1 }).toArray(),
    col('vendor_staff_assignments').find({ booking_id: booking._id }).toArray(),
    col('vendor_booking_tasks').find({ booking_id: booking._id }).toArray(),
    col('reviews').findOne({ booking_id: booking._id }),
  ]);

  return {
    booking,
    vendor,
    event,
    status_history: history,
    payments,
    staff_assignments: staffAssignments,
    tasks,
    review,
  };
}

export async function transitionBookingState(
  auth: AuthContext,
  booking: BookingDoc,
  targetStatus: BookingStatus,
  reason?: string
) {
  const allowed = BOOKING_TRANSITIONS[booking.booking_status] ?? [];
  if (!allowed.includes(targetStatus)) {
    throw AppError.badRequest(`Invalid transition from ${booking.booking_status} to ${targetStatus}`);
  }

  const now = new Date();
  const updateSet: Record<string, unknown> = {
    booking_status: targetStatus,
    updated_at: now,
  };
  if (targetStatus === 'accepted' || targetStatus === 'awaiting_payment') updateSet.accepted_at = now;
  if (targetStatus === 'confirmed') updateSet.confirmed_at = now;
  if (targetStatus === 'completed') updateSet.completed_at = now;
  if (targetStatus === 'cancelled') {
    updateSet.cancelled_at = now;
    updateSet.cancellation_reason = reason ?? 'Cancelled';
  }

  await withTransaction(async (session) => {
    await col('bookings').updateOne({ _id: booking._id }, { $set: updateSet }, { session });
    await col('booking_status_history').insertOne(
      {
        _id: new ObjectId(),
        booking_id: booking._id,
        previous_status: booking.booking_status,
        new_status: targetStatus,
        changed_by: auth.userId,
        reason,
        created_at: now,
      },
      { session }
    );

    if (targetStatus === 'cancelled' || targetStatus === 'rejected') {
      await col('availability_slots').deleteMany({ booking_id: booking._id }, { session });
    } else if (targetStatus === 'confirmed') {
      await col('availability_slots').updateOne(
        { booking_id: booking._id },
        { $set: { status: 'confirmed', expires_at: null, updated_at: now } },
        { session }
      );
    }
  });

  await recordAuditLog({
    actorId: auth.userId,
    actorRole: auth.platformRole,
    action: `booking.${targetStatus}`,
    entityType: 'booking',
    entityId: booking._id.toHexString(),
    previousValues: { booking_status: booking.booking_status },
    newValues: { booking_status: targetStatus, reason: reason ?? null },
  });

  return col('bookings').findOne({ _id: booking._id });
}

export async function toggleBookingChecklistItem(
  booking: BookingDoc,
  itemId: string,
  done: boolean
) {
  const updatedChecklist = booking.booking_checklist.map((item) =>
    item.id === itemId ? { ...item, done } : item
  );
  await col('bookings').updateOne(
    { _id: booking._id },
    { $set: { booking_checklist: updatedChecklist, updated_at: new Date() } }
  );
  return col('bookings').findOne({ _id: booking._id });
}
