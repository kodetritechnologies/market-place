import { ObjectId } from 'mongodb';
import { AppError } from '../../constants/messages.js';
import { parseObjectId } from '../../helpers/objectId.helper.js';
import { getPagination, paginatedResult } from '../../helpers/pagination.helper.js';
import { generateCode } from '../../helpers/slug.helper.js';
import { AuthContext } from '../../middlewares/auth.middleware.js';
import { col } from '../../models/collections.js';
import { recordAuditLog } from '../common/audit.service.js';

export async function listAdminEvents(query: { page?: number; limit?: number; status?: string }) {
  const { page, limit, skip } = getPagination(query);
  const filter: Record<string, unknown> = {};
  if (query.status) filter.status = query.status;
  const [items, total] = await Promise.all([
    col('events').find(filter).sort({ created_at: -1 }).skip(skip).limit(limit).toArray(),
    col('events').countDocuments(filter),
  ]);
  return paginatedResult(items, total, page, limit);
}

export async function listAdminBookings(query: { page?: number; limit?: number; status?: string }) {
  const { page, limit, skip } = getPagination(query);
  const filter: Record<string, unknown> = {};
  if (query.status) filter.booking_status = query.status;
  const [items, total] = await Promise.all([
    col('bookings').find(filter).sort({ created_at: -1 }).skip(skip).limit(limit).toArray(),
    col('bookings').countDocuments(filter),
  ]);
  return paginatedResult(items, total, page, limit);
}

export async function listAdminQuotations(query: { page?: number; limit?: number; status?: string }) {
  const { page, limit, skip } = getPagination(query);
  const filter: Record<string, unknown> = {};
  if (query.status) filter.quotation_status = query.status;
  const [items, total] = await Promise.all([
    col('quotations').find(filter).sort({ created_at: -1 }).skip(skip).limit(limit).toArray(),
    col('quotations').countDocuments(filter),
  ]);
  return paginatedResult(items, total, page, limit);
}

export async function listAdminPayments(query: { page?: number; limit?: number; status?: string }) {
  const { page, limit, skip } = getPagination(query);
  const filter: Record<string, unknown> = {};
  if (query.status) filter.payment_status = query.status;
  const [items, total] = await Promise.all([
    col('payments').find(filter).sort({ created_at: -1 }).skip(skip).limit(limit).toArray(),
    col('payments').countDocuments(filter),
  ]);
  return paginatedResult(items, total, page, limit);
}

export async function listAdminCommissions(query: { page?: number; limit?: number; status?: string }) {
  const { page, limit, skip } = getPagination(query);
  const filter: Record<string, unknown> = {};
  if (query.status) filter.status = query.status;
  const [items, total] = await Promise.all([
    col('commissions').find(filter).sort({ created_at: -1 }).skip(skip).limit(limit).toArray(),
    col('commissions').countDocuments(filter),
  ]);
  return paginatedResult(items, total, page, limit);
}

export async function listAdminPayouts(query: { page?: number; limit?: number; status?: string }) {
  const { page, limit, skip } = getPagination(query);
  const filter: Record<string, unknown> = {};
  if (query.status) filter.payout_status = query.status;
  const [items, total] = await Promise.all([
    col('vendor_payouts').find(filter).sort({ created_at: -1 }).skip(skip).limit(limit).toArray(),
    col('vendor_payouts').countDocuments(filter),
  ]);
  return paginatedResult(items, total, page, limit);
}

export async function processAdminVendorPayout(
  auth: AuthContext,
  input: { vendor_id: string; booking_ids: string[]; notes?: string }
) {
  const vendorObjId = parseObjectId(input.vendor_id, 'vendor_id');
  const bookingObjIds = input.booking_ids.map((id) => parseObjectId(id, 'booking_ids'));

  const commissions = await col('commissions')
    .find({
      vendor_id: vendorObjId,
      booking_id: { $in: bookingObjIds },
      status: 'accrued',
    })
    .toArray();

  if (commissions.length === 0) {
    throw AppError.badRequest('No unsettled accrued commissions found for specified vendor bookings');
  }

  const totalNetPayable = commissions.reduce((sum, c) => sum + c.net_payable_paise, 0);
  const now = new Date();
  const payoutDoc = {
    _id: new ObjectId(),
    vendor_id: vendorObjId,
    booking_ids: commissions.map((c) => c.booking_id),
    amount_paise: totalNetPayable,
    payout_reference: generateCode('PAYOUT'),
    payout_status: 'processed' as const,
    notes: input.notes,
    processed_at: now,
    created_at: now,
    updated_at: now,
  };

  await col('vendor_payouts').insertOne(payoutDoc);
  await col('commissions').updateMany(
    { _id: { $in: commissions.map((c) => c._id) } },
    { $set: { status: 'settled', updated_at: now } }
  );

  await recordAuditLog({
    actorId: auth.userId,
    actorRole: auth.platformRole,
    action: 'payout.processed',
    entityType: 'vendor_payout',
    entityId: payoutDoc._id.toHexString(),
    newValues: { vendor_id: vendorObjId.toHexString(), amount_paise: totalNetPayable },
  });

  return payoutDoc;
}

export async function listAdminSubscriptions() {
  const [plans, subscriptions] = await Promise.all([
    col('subscription_plans').find().sort({ sort_order: 1 }).toArray(),
    col('subscriptions').find().sort({ created_at: -1 }).limit(100).toArray(),
  ]);
  return { plans, subscriptions };
}

export async function upsertSubscriptionPlan(
  auth: AuthContext,
  input: {
    code: string;
    name: string;
    description: string;
    price_paise: number;
    billing_period: 'monthly' | 'annual';
    feature_limits: {
      max_portfolio_items: number;
      max_services: number;
      max_staff_accounts: number;
      monthly_lead_credits: number;
      advanced_analytics: boolean;
      team_management: boolean;
    };
    features: string[];
    status: 'active' | 'inactive';
    sort_order: number;
  }
) {
  const existing = await col('subscription_plans').findOne({ code: input.code });
  if (existing) {
    await col('subscription_plans').updateOne({ _id: existing._id }, { $set: input });
    return col('subscription_plans').findOne({ _id: existing._id });
  }
  const doc = { _id: new ObjectId(), ...input, created_at: new Date() };
  await col('subscription_plans').insertOne(doc);
  await recordAuditLog({
    actorId: auth.userId,
    actorRole: auth.platformRole,
    action: 'subscription_plan.created',
    entityType: 'subscription_plan',
    entityId: doc._id.toHexString(),
    newValues: { code: doc.code, price_paise: doc.price_paise },
  });
  return doc;
}
