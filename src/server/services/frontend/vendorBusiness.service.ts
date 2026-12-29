import { ObjectId } from 'mongodb';
import { AppError } from '../../constants/messages.js';
import { parseObjectId, tryParseObjectId } from '../../helpers/objectId.helper.js';
import { AuthContext } from '../../middlewares/auth.middleware.js';
import { col } from '../../models/collections.js';
import { VendorProfileDoc } from '../../models/types.js';

export async function getVendorBusinessDashboard(vendor: VendorProfileDoc) {
  const [bookings, quotations, commissions, payouts, customers, resources, subscription, servicesCount, portfolioCount] =
    await Promise.all([
      col('bookings').find({ vendor_id: vendor._id }).sort({ created_at: -1 }).toArray(),
      col('quotations').find({ vendor_id: vendor._id }).sort({ created_at: -1 }).toArray(),
      col('commissions').find({ vendor_id: vendor._id }).toArray(),
      col('vendor_payouts').find({ vendor_id: vendor._id }).sort({ created_at: -1 }).toArray(),
      col('vendor_customers').countDocuments({ vendor_id: vendor._id }),
      col('vendor_resources').countDocuments({ vendor_id: vendor._id }),
      col('subscriptions').findOne({ vendor_id: vendor._id, status: 'active' }),
      col('vendor_services').countDocuments({ vendor_id: vendor._id, status: 'active' }),
      col('vendor_portfolio').countDocuments({ vendor_id: vendor._id }),
    ]);

  const activeBookings = bookings.filter((b) => !['cancelled', 'rejected'].includes(b.booking_status));
  const grossEarningsPaise = activeBookings.reduce((sum, b) => sum + b.payment_summary.paid_paise, 0);
  const netPayablePaise = commissions.reduce((sum, c) => sum + c.net_payable_paise, 0);
  const settledPayoutPaise = payouts
    .filter((p) => p.payout_status === 'processed')
    .reduce((sum, p) => sum + p.amount_paise, 0);

  return {
    vendor,
    kpis: {
      total_bookings: bookings.length,
      confirmed_bookings: bookings.filter((b) => b.booking_status === 'confirmed').length,
      completed_bookings: bookings.filter((b) => b.booking_status === 'completed').length,
      pending_quotations: quotations.filter((q) => ['submitted', 'revised', 'shortlisted'].includes(q.quotation_status)).length,
      gross_collected_paise: grossEarningsPaise,
      net_payable_paise: netPayablePaise,
      settled_payouts_paise: settledPayoutPaise,
      crm_customers_count: customers,
      resources_count: resources,
      services_count: servicesCount,
      portfolio_count: portfolioCount,
    },
    subscription,
    recent_bookings: bookings.slice(0, 8),
  };
}

export async function getVendorEarningsLedger(vendor: VendorProfileDoc) {
  const [commissions, payouts, payments] = await Promise.all([
    col('commissions').find({ vendor_id: vendor._id }).sort({ created_at: -1 }).toArray(),
    col('vendor_payouts').find({ vendor_id: vendor._id }).sort({ created_at: -1 }).toArray(),
    col('payments').find({ vendor_id: vendor._id, payment_status: 'verified' }).sort({ created_at: -1 }).toArray(),
  ]);
  return { commissions, payouts, payments };
}

export async function listVendorCustomers(vendor: VendorProfileDoc) {
  return col('vendor_customers').find({ vendor_id: vendor._id }).sort({ updated_at: -1 }).toArray();
}

export async function upsertVendorCustomer(
  vendor: VendorProfileDoc,
  input: {
    name: string;
    email?: string;
    phone?: string;
    city?: string;
    notes: string;
    follow_up_date?: string;
    tags: string[];
  }
) {
  const now = new Date();
  const doc = {
    _id: new ObjectId(),
    vendor_id: vendor._id,
    name: input.name,
    contact_details: { email: input.email, phone: input.phone, city: input.city },
    notes: input.notes,
    follow_up_date: input.follow_up_date ? new Date(input.follow_up_date) : null,
    tags: input.tags,
    created_at: now,
    updated_at: now,
  };
  await col('vendor_customers').insertOne(doc);
  return doc;
}

export async function listVendorResources(vendor: VendorProfileDoc) {
  return col('vendor_resources').find({ vendor_id: vendor._id }).toArray();
}

export async function createVendorResource(
  vendor: VendorProfileDoc,
  input: { resource_name: string; resource_type: 'team' | 'equipment' | 'venue_hall' | 'vehicle'; capacity: number }
) {
  const doc = {
    _id: new ObjectId(),
    vendor_id: vendor._id,
    resource_name: input.resource_name,
    resource_type: input.resource_type,
    capacity: input.capacity,
    status: 'active' as const,
    created_at: new Date(),
  };
  await col('vendor_resources').insertOne(doc);
  return doc;
}

export async function listStaffAssignmentsAndTasks(vendor: VendorProfileDoc, auth: AuthContext) {
  const filter: Record<string, unknown> = { vendor_id: vendor._id };
  // If user is pure vendor_staff without booking:manage permission, scope to their assignments if desired or show team roster
  const [assignments, tasks, members] = await Promise.all([
    col('vendor_staff_assignments').find(filter).sort({ created_at: -1 }).toArray(),
    col('vendor_booking_tasks').find(filter).sort({ created_at: -1 }).toArray(),
    col('organization_members').find({ organization_id: vendor.organization_id, status: 'active' }).toArray(),
  ]);
  const staffUserIds = members.map((m) => m.user_id);
  const users = staffUserIds.length
    ? await col('users').find({ _id: { $in: staffUserIds } }, { projection: { password_hash: 0 } }).toArray()
    : [];

  return {
    assignments: assignments.map((a) => ({
      ...a,
      staff_name: users.find((u) => u._id.equals(a.staff_user_id))?.full_name ?? 'Team Member',
      is_mine: a.staff_user_id.equals(auth.userId),
    })),
    tasks,
    team_members: members.map((m) => ({
      ...m,
      user: users.find((u) => u._id.equals(m.user_id)) ?? null,
    })),
  };
}

export async function assignStaffToBooking(
  auth: AuthContext,
  vendor: VendorProfileDoc,
  input: { booking_id: string; staff_user_id: string; assignment_role: string; notes?: string }
) {
  const bookingId = parseObjectId(input.booking_id, 'booking_id');
  const booking = await col('bookings').findOne({ _id: bookingId, vendor_id: vendor._id });
  if (!booking) throw AppError.notFound('Booking not found for this vendor');

  const staffUserId = parseObjectId(input.staff_user_id, 'staff_user_id');
  const member = await col('organization_members').findOne({
    organization_id: vendor.organization_id,
    user_id: staffUserId,
    status: 'active',
  });
  if (!member) throw AppError.badRequest('User is not an active member of this vendor organization');

  const now = new Date();
  const doc = {
    _id: new ObjectId(),
    vendor_id: vendor._id,
    booking_id: booking._id,
    staff_user_id: staffUserId,
    assignment_role: input.assignment_role,
    notes: input.notes,
    status: 'assigned' as const,
    assigned_by: auth.userId,
    created_at: now,
    updated_at: now,
  };
  await col('vendor_staff_assignments').insertOne(doc);
  return doc;
}

export async function createVendorBookingTask(
  vendor: VendorProfileDoc,
  input: { booking_id: string; title: string; description?: string; assigned_to?: string | null; due_at?: string }
) {
  const bookingId = parseObjectId(input.booking_id, 'booking_id');
  const booking = await col('bookings').findOne({ _id: bookingId, vendor_id: vendor._id });
  if (!booking) throw AppError.notFound('Booking not found for this vendor');

  const now = new Date();
  const doc = {
    _id: new ObjectId(),
    vendor_id: vendor._id,
    booking_id: booking._id,
    title: input.title,
    description: input.description,
    assigned_to: tryParseObjectId(input.assigned_to),
    due_at: input.due_at ? new Date(input.due_at) : null,
    status: 'pending' as const,
    created_at: now,
    updated_at: now,
  };
  await col('vendor_booking_tasks').insertOne(doc);
  return doc;
}

export async function updateVendorBookingTaskStatus(
  vendor: VendorProfileDoc,
  taskId: string,
  status: 'pending' | 'in_progress' | 'completed'
) {
  const id = parseObjectId(taskId, 'taskId');
  const task = await col('vendor_booking_tasks').findOne({ _id: id, vendor_id: vendor._id });
  if (!task) throw AppError.notFound('Task not found');
  await col('vendor_booking_tasks').updateOne({ _id: id }, { $set: { status, updated_at: new Date() } });
  return col('vendor_booking_tasks').findOne({ _id: id });
}

export async function listSubscriptionPlans() {
  return col('subscription_plans').find({ status: 'active' }).sort({ sort_order: 1 }).toArray();
}

export async function activateVendorSubscription(
  vendor: VendorProfileDoc,
  input: { plan_code: string; billing_period?: 'monthly' | 'annual' }
) {
  const plan = await col('subscription_plans').findOne({ code: input.plan_code, status: 'active' });
  if (!plan) throw AppError.notFound('Subscription plan not found');

  const now = new Date();
  const period = input.billing_period ?? plan.billing_period;
  const renewalDays = period === 'annual' ? 365 : 30;
  const renewalDate = new Date(now.getTime() + renewalDays * 86400 * 1000);

  await col('subscriptions').updateMany(
    { vendor_id: vendor._id, status: 'active' },
    { $set: { status: 'cancelled', updated_at: now } }
  );

  const subDoc = {
    _id: new ObjectId(),
    organization_id: vendor.organization_id,
    vendor_id: vendor._id,
    plan_id: plan._id,
    billing_period: period,
    price_paise: plan.price_paise,
    start_date: now,
    renewal_date: renewalDate,
    status: 'active' as const,
    created_at: now,
    updated_at: now,
  };
  await col('subscriptions').insertOne(subDoc);
  return { subscription: subDoc, plan };
}
