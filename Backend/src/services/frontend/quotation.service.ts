import { ObjectId } from 'mongodb';
import { withTransaction } from '../../config/database.js';
import { AppError } from '../../constants/messages.js';
import { calculateBasisPoints, computeQuotationTotals } from '../../helpers/money.helper.js';
import { parseObjectId, tryParseObjectId } from '../../helpers/objectId.helper.js';
import { getPagination, paginatedResult } from '../../helpers/pagination.helper.js';
import { generateCode } from '../../helpers/slug.helper.js';
import { AuthContext } from '../../middlewares/auth.middleware.js';
import { assertEventAccess, assertVendorAccess, getActiveVendorForUser } from '../../middlewares/policy.middleware.js';
import { col } from '../../models/collections.js';
import { createNotification } from '../common/notification.service.js';
import { createBookingWithAtomicSlotLock } from './booking.service.js';

export async function createEventLead(
  auth: AuthContext,
  input: {
    event_id: string;
    title: string;
    requirements: string;
    target_categories: string[];
    budget_paise?: number;
    share_contact_after_consent: boolean;
    share_exact_venue: boolean;
  }
) {
  const eventId = parseObjectId(input.event_id, 'event_id');
  const event = await assertEventAccess(auth, eventId);
  const categoryIds = input.target_categories.map((id) => parseObjectId(id, 'target_categories'));

  const now = new Date();
  const leadDoc = {
    _id: new ObjectId(),
    event_id: event._id,
    customer_user_id: auth.userId,
    title: input.title,
    event_type: event.event_type,
    city_id: event.city_id ?? null,
    city_name: event.city_name,
    event_date: event.event_date,
    guest_count: event.guest_count,
    budget_paise: input.budget_paise ?? event.budget_paise,
    requirements: input.requirements,
    target_categories: categoryIds,
    lead_status: 'open' as const,
    visibility_settings: {
      share_contact_after_consent: input.share_contact_after_consent,
      share_exact_venue: input.share_exact_venue,
      consented_vendor_ids: [],
    },
    created_at: now,
    updated_at: now,
  };
  await col('event_leads').insertOne(leadDoc);
  return leadDoc;
}

export async function listLeadsForUserOrVendor(auth: AuthContext, query: { mode?: string; page?: number; limit?: number }) {
  const { page, limit, skip } = getPagination(query);

  // Check if user belongs to a vendor organization and wants matching marketplace leads
  if (query.mode === 'vendor') {
    const vendor = await getActiveVendorForUser(auth);
    const vendorCategories = await col('vendor_categories').find({ vendor_id: vendor._id, status: 'active' }).toArray();
    const catIds = vendorCategories.map((c) => c.category_id);

    const filter: Record<string, unknown> = { lead_status: { $in: ['open', 'quoted'] } };
    if (catIds.length > 0) filter.target_categories = { $in: catIds };

    const [leads, total] = await Promise.all([
      col('event_leads').find(filter).sort({ created_at: -1 }).skip(skip).limit(limit).toArray(),
      col('event_leads').countDocuments(filter),
    ]);

    const customerIds = Array.from(new Set(leads.map((l) => l.customer_user_id.toHexString()))).map((id) => new ObjectId(id));
    const eventIds = Array.from(new Set(leads.map((l) => l.event_id.toHexString()))).map((id) => new ObjectId(id));
    const [customers, events] = await Promise.all([
      customerIds.length ? col('users').find({ _id: { $in: customerIds } }).toArray() : [],
      eventIds.length ? col('events').find({ _id: { $in: eventIds } }).toArray() : [],
    ]);

    // Privacy check: only expose customer mobile/email & exact venue if customer explicitly granted consent to THIS vendor
    const redactedLeads = leads.map((lead) => {
      const isConsented = lead.visibility_settings.consented_vendor_ids.some((vid) => vid.equals(vendor._id));
      const cust = customers.find((u) => u._id.equals(lead.customer_user_id));
      const ev = events.find((e) => e._id.equals(lead.event_id));
      return {
        ...lead,
        consent_granted: isConsented,
        customer_contact: isConsented
          ? { name: cust?.full_name, email: cust?.email, mobile: cust?.mobile }
          : { name: 'Verified Customer (Consent required)', email: null, mobile: null },
        exact_venue: isConsented || lead.visibility_settings.share_exact_venue ? ev?.venue ?? lead.city_name : `${lead.city_name} (Approximate)`,
      };
    });

    return paginatedResult(redactedLeads, total, page, limit);
  }

  const filter = { customer_user_id: auth.userId };
  const [leads, total] = await Promise.all([
    col('event_leads').find(filter).sort({ created_at: -1 }).skip(skip).limit(limit).toArray(),
    col('event_leads').countDocuments(filter),
  ]);
  return paginatedResult(leads, total, page, limit);
}

export async function grantLeadConsentToVendor(
  auth: AuthContext,
  leadId: string,
  input: { vendor_id: string; share_exact_venue: boolean }
) {
  const leadObjId = parseObjectId(leadId, 'leadId');
  const lead = await col('event_leads').findOne({ _id: leadObjId });
  if (!lead) throw AppError.notFound('Lead not found');
  if (!lead.customer_user_id.equals(auth.userId)) {
    throw AppError.forbidden('Only lead owner can grant contact sharing consent');
  }

  const vendorObjId = parseObjectId(input.vendor_id, 'vendor_id');
  const now = new Date();
  await col('event_leads').updateOne(
    { _id: leadObjId },
    {
      $addToSet: { 'visibility_settings.consented_vendor_ids': vendorObjId },
      $set: {
        'visibility_settings.share_contact_after_consent': true,
        'visibility_settings.share_exact_venue': input.share_exact_venue,
        'visibility_settings.consent_granted_at': now,
        updated_at: now,
      },
    }
  );
  return col('event_leads').findOne({ _id: leadObjId });
}

export async function submitQuotationForLead(
  auth: AuthContext,
  input: {
    lead_id: string;
    service_id?: string | null;
    line_items: Array<{ label: string; description?: string; quantity: number; unit_price_paise: number }>;
    inclusions: string[];
    exclusions: string[];
    tax_rate_bps: number;
    discount_paise: number;
    advance_required_paise: number;
    validity_date: string;
    terms: string;
    notes?: string;
  }
) {
  const vendor = await getActiveVendorForUser(auth);
  await assertVendorAccess(auth, vendor._id, 'quotation:submit');
  if (vendor.verification_status !== 'approved') {
    throw AppError.forbidden('Only verified approved vendors can submit quotations');
  }

  const leadObjId = parseObjectId(input.lead_id, 'lead_id');
  const lead = await col('event_leads').findOne({ _id: leadObjId });
  if (!lead) throw AppError.notFound('Lead not found');

  const computedItems = input.line_items.map((item) => ({
    label: item.label,
    description: item.description,
    quantity: item.quantity,
    unit_price_paise: item.unit_price_paise,
    total_paise: item.quantity * item.unit_price_paise,
  }));

  const totals = computeQuotationTotals(computedItems, input.tax_rate_bps, input.discount_paise);
  const now = new Date();
  const quotationId = new ObjectId();

  const doc = {
    _id: quotationId,
    lead_id: lead._id,
    event_id: lead.event_id,
    vendor_id: vendor._id,
    service_id: tryParseObjectId(input.service_id),
    quotation_number: generateCode('QT'),
    line_items: computedItems,
    inclusions: input.inclusions,
    exclusions: input.exclusions,
    tax_rate_bps: input.tax_rate_bps,
    subtotal_paise: totals.subtotal_paise,
    tax_paise: totals.tax_paise,
    discount_paise: totals.discount_paise,
    total_paise: totals.total_paise,
    advance_required_paise: Math.min(totals.total_paise, input.advance_required_paise),
    validity_date: new Date(input.validity_date),
    terms: input.terms,
    notes: input.notes,
    quotation_status: 'submitted' as const,
    revision_number: 1,
    created_at: now,
    updated_at: now,
  };

  await col('quotations').insertOne(doc);
  await col('event_leads').updateOne({ _id: lead._id, lead_status: 'open' }, { $set: { lead_status: 'quoted', updated_at: now } });

  await createNotification({
    userId: lead.customer_user_id,
    type: 'quotation_received',
    title: `Quotation ${doc.quotation_number} from ${vendor.display_name}`,
    message: `Total quote Rs ${(doc.total_paise / 100).toLocaleString('en-IN')} received for "${lead.title}".`,
    referenceType: 'quotation',
    referenceId: quotationId,
  });

  return doc;
}

export async function listQuotations(auth: AuthContext, query: { event_id?: string; lead_id?: string }) {
  const filter: Record<string, unknown> = {};
  if (query.event_id && ObjectId.isValid(query.event_id)) filter.event_id = new ObjectId(query.event_id);
  if (query.lead_id && ObjectId.isValid(query.lead_id)) filter.lead_id = new ObjectId(query.lead_id);

  // Determine customer events + vendor ownership visibility
  const [myEvents, ownedVendors] = await Promise.all([
    col('events').find({ customer_user_id: auth.userId }).toArray(),
    col('vendor_profiles').find({ owner_user_id: auth.userId }).toArray(),
  ]);
  const eventIds = myEvents.map((e) => e._id);
  const vendorIds = ownedVendors.map((v) => v._id);

  const scopeFilter = {
    ...filter,
    $or: [{ event_id: { $in: eventIds } }, { vendor_id: { $in: vendorIds } }],
  };
  const items = await col('quotations').find(scopeFilter).sort({ created_at: -1 }).toArray();
  const qVendorIds = Array.from(new Set(items.map((q) => q.vendor_id.toHexString()))).map((id) => new ObjectId(id));
  const vendors = qVendorIds.length ? await col('vendor_profiles').find({ _id: { $in: qVendorIds } }).toArray() : [];

  return {
    items: items.map((q) => ({
      ...q,
      vendor_name: vendors.find((v) => v._id.equals(q.vendor_id))?.display_name ?? 'Vendor',
    })),
  };
}

export async function getQuotationDetail(auth: AuthContext, quotationId: string) {
  const id = parseObjectId(quotationId, 'quotationId');
  const quotation = await col('quotations').findOne({ _id: id });
  if (!quotation) throw AppError.notFound('Quotation not found');
  const revisions = await col('quotation_revisions').find({ quotation_id: id }).sort({ revision_number: 1 }).toArray();
  const vendor = await col('vendor_profiles').findOne({ _id: quotation.vendor_id });
  const event = await col('events').findOne({ _id: quotation.event_id });

  const isVendorMember = vendor ? await assertVendorAccess(auth, vendor._id).then(() => true).catch(() => false) : false;
  const isEventMember = event ? await assertEventAccess(auth, event._id).then(() => true).catch(() => false) : false;
  if (!isVendorMember && !isEventMember) throw AppError.forbidden('No access to this quotation');

  return { quotation, vendor, event, revisions };
}

export async function reviseQuotation(auth: AuthContext, quotationId: string, input: Record<string, unknown>) {
  const id = parseObjectId(quotationId, 'quotationId');
  const existing = await col('quotations').findOne({ _id: id });
  if (!existing) throw AppError.notFound('Quotation not found');
  await assertVendorAccess(auth, existing.vendor_id, 'quotation:submit');

  if (existing.quotation_status === 'converted') {
    throw AppError.badRequest('Converted quotation cannot be revised');
  }

  const now = new Date();
  await col('quotation_revisions').insertOne({
    _id: new ObjectId(),
    quotation_id: existing._id,
    revision_number: existing.revision_number,
    quotation_snapshot: { ...existing },
    created_by: auth.userId,
    created_at: now,
  });

  const rawItems = (input.line_items as typeof existing.line_items | undefined) ?? existing.line_items;
  const line_items = rawItems.map((item) => ({
    label: item.label,
    description: item.description,
    quantity: item.quantity,
    unit_price_paise: item.unit_price_paise,
    total_paise: item.quantity * item.unit_price_paise,
  }));
  const taxRate = typeof input.tax_rate_bps === 'number' ? input.tax_rate_bps : existing.tax_rate_bps;
  const discountPaise = typeof input.discount_paise === 'number' ? input.discount_paise : existing.discount_paise;
  const totals = computeQuotationTotals(line_items, taxRate, discountPaise);

  await col('quotations').updateOne(
    { _id: id },
    {
      $set: {
        line_items,
        inclusions: (input.inclusions as string[] | undefined) ?? existing.inclusions,
        exclusions: (input.exclusions as string[] | undefined) ?? existing.exclusions,
        tax_rate_bps: taxRate,
        discount_paise: totals.discount_paise,
        subtotal_paise: totals.subtotal_paise,
        tax_paise: totals.tax_paise,
        total_paise: totals.total_paise,
        advance_required_paise:
          typeof input.advance_required_paise === 'number'
            ? input.advance_required_paise
            : existing.advance_required_paise,
        terms: typeof input.terms === 'string' ? input.terms : existing.terms,
        notes: typeof input.notes === 'string' ? input.notes : existing.notes,
        quotation_status: 'revised',
        revision_number: existing.revision_number + 1,
        updated_at: now,
      },
    }
  );

  return col('quotations').findOne({ _id: id });
}

export async function decideOnQuotation(
  auth: AuthContext,
  quotationId: string,
  decision: 'shortlisted' | 'accepted' | 'rejected'
) {
  const id = parseObjectId(quotationId, 'quotationId');
  const quotation = await col('quotations').findOne({ _id: id });
  if (!quotation) throw AppError.notFound('Quotation not found');
  await assertEventAccess(auth, quotation.event_id);

  await col('quotations').updateOne(
    { _id: id },
    { $set: { quotation_status: decision, updated_at: new Date() } }
  );

  if (decision === 'accepted') {
    await col('event_leads').updateOne(
      { _id: quotation.lead_id },
      { $set: { lead_status: 'accepted', updated_at: new Date() } }
    );
  }
  return col('quotations').findOne({ _id: id });
}

export async function convertQuotationToBooking(auth: AuthContext, quotationId: string) {
  const id = parseObjectId(quotationId, 'quotationId');
  const quotation = await col('quotations').findOne({ _id: id });
  if (!quotation) throw AppError.notFound('Quotation not found');

  if (quotation.converted_booking_id) {
    return col('bookings').findOne({ _id: quotation.converted_booking_id });
  }

  const event = await assertEventAccess(auth, quotation.event_id);
  const vendor = await col('vendor_profiles').findOne({ _id: quotation.vendor_id });
  if (!vendor) throw AppError.notFound('Vendor not found');

  const service = quotation.service_id
    ? await col('vendor_services').findOne({ _id: quotation.service_id })
    : await col('vendor_services').findOne({ vendor_id: vendor._id, status: 'active' });

  const serviceId = service?._id ?? new ObjectId();
  const category = service ? await col('categories').findOne({ _id: service.category_id }) : null;
  const commissionRateBps = category?.default_commission_bps ?? 1000;
  const bookingId = new ObjectId();

  return withTransaction(async (session) => {
    const booking = await createBookingWithAtomicSlotLock({
      session,
      bookingId,
      eventId: event._id,
      customerUserId: event.customer_user_id,
      customerOrganizationId: event.customer_organization_id,
      vendorId: vendor._id,
      vendorOrganizationId: vendor.organization_id,
      serviceId,
      packageId: null,
      quotationId: quotation._id,
      bookingSource: 'quotation',
      eventDate: event.event_date,
      startTime: event.start_time,
      endTime: event.end_time,
      guestCount: event.guest_count,
      venue: event.venue,
      eventDetails: event.description || `Converted from quotation ${quotation.quotation_number}`,
      priceSnapshot: {
        base_price_paise: quotation.subtotal_paise,
        tax_rate_bps: quotation.tax_rate_bps,
        tax_paise: quotation.tax_paise,
        discount_paise: quotation.discount_paise,
        total_paise: quotation.total_paise,
        advance_required_paise:
          quotation.advance_required_paise > 0
            ? quotation.advance_required_paise
            : calculateBasisPoints(quotation.total_paise, 3000),
        pricing_model: 'custom_quotation',
        package_name: `Quotation ${quotation.quotation_number}`,
        service_title: service?.title ?? 'Custom Event Package',
        line_items: quotation.line_items.map((li) => ({
          label: li.label,
          quantity: li.quantity,
          unit_price_paise: li.unit_price_paise,
          total_paise: li.total_paise,
        })),
      },
      termsSnapshot: {
        inclusions: quotation.inclusions,
        exclusions: quotation.exclusions,
        deliverables: quotation.line_items.map((li) => li.label),
        terms: quotation.terms,
        cancellation_policy: 'Refund tiers calculated per booking cancellation policy.',
      },
      commissionRateBps,
      initialStatus: 'awaiting_payment',
      actorId: auth.userId,
      vendorOwnerUserId: vendor.owner_user_id,
      vendorDisplayName: vendor.display_name,
    });

    await col('quotations').updateOne(
      { _id: quotation._id },
      { $set: { quotation_status: 'converted', converted_booking_id: booking._id, updated_at: new Date() } },
      { session }
    );
    await col('event_leads').updateOne(
      { _id: quotation.lead_id },
      { $set: { lead_status: 'closed', updated_at: new Date() } },
      { session }
    );

    return booking;
  });
}
