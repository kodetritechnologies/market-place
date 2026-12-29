import { AppError } from '../../constants/messages.js';
import { VerificationStatus } from '../../constants/roles.js';
import { parseObjectId } from '../../helpers/objectId.helper.js';
import { getPagination, paginatedResult } from '../../helpers/pagination.helper.js';
import { AuthContext } from '../../middlewares/auth.middleware.js';
import { col } from '../../models/collections.js';
import { VerificationAuditEntry } from '../../models/types.js';
import { recordAuditLog } from '../common/audit.service.js';
import { createNotification } from '../common/notification.service.js';

export async function listAdminVendors(query: {
  page?: number;
  limit?: number;
  q?: string;
  verification_status?: string;
  status?: string;
}) {
  const { page, limit, skip } = getPagination(query);
  const filter: Record<string, unknown> = {};
  if (query.verification_status) filter.verification_status = query.verification_status;
  if (query.status) filter.status = query.status;
  if (query.q) {
    filter.$or = [
      { display_name: { $regex: query.q, $options: 'i' } },
      { primary_city_name: { $regex: query.q, $options: 'i' } },
    ];
  }

  const [vendors, total] = await Promise.all([
    col('vendor_profiles').find(filter).sort({ created_at: -1 }).skip(skip).limit(limit).toArray(),
    col('vendor_profiles').countDocuments(filter),
  ]);

  const vendorIds = vendors.map((v) => v._id);
  const verifications = vendorIds.length
    ? await col('vendor_verifications').find({ vendor_id: { $in: vendorIds } }).toArray()
    : [];

  const enriched = vendors.map((v) => ({
    ...v,
    verification: verifications.find((ver) => ver.vendor_id.equals(v._id)) ?? null,
  }));

  return paginatedResult(enriched, total, page, limit);
}

export async function transitionVendorVerification(
  auth: AuthContext,
  vendorId: string,
  decision: {
    action: VerificationAuditEntry['action'];
    targetStatus: VerificationStatus;
    notes?: string;
  },
  ipAddress?: string
) {
  const vendorObjId = parseObjectId(vendorId, 'vendorId');
  const vendor = await col('vendor_profiles').findOne({ _id: vendorObjId });
  if (!vendor) throw AppError.notFound('Vendor not found');

  const verification = await col('vendor_verifications').findOne({ vendor_id: vendorObjId });
  const now = new Date();
  const previousStatus = vendor.verification_status;

  const auditEntry: VerificationAuditEntry = {
    action: decision.action,
    actor_id: auth.userId,
    notes: decision.notes,
    previous_status: previousStatus,
    new_status: decision.targetStatus,
    timestamp: now,
  };

  await col('vendor_profiles').updateOne(
    { _id: vendorObjId },
    {
      $set: {
        verification_status: decision.targetStatus,
        status: decision.targetStatus === 'suspended' ? 'suspended' : 'active',
        updated_at: now,
      },
    }
  );

  if (verification) {
    await col('vendor_verifications').updateOne(
      { _id: verification._id },
      {
        $set: {
          verification_status: decision.targetStatus,
          reviewer_id: auth.userId,
          review_notes: decision.notes ?? null,
          reviewed_at: now,
          updated_at: now,
        },
        $push: { audit_history: auditEntry },
      }
    );
  }

  await Promise.all([
    recordAuditLog({
      actorId: auth.userId,
      actorRole: auth.platformRole,
      action: `vendor.verification.${decision.action}`,
      entityType: 'vendor_profile',
      entityId: vendorObjId.toHexString(),
      previousValues: { verification_status: previousStatus },
      newValues: { verification_status: decision.targetStatus, notes: decision.notes ?? null },
      ipAddress,
    }),
    createNotification({
      userId: vendor.owner_user_id,
      type: 'vendor_verification_update',
      title: `Vendor verification ${decision.targetStatus.replace(/_/g, ' ')}`,
      message: decision.notes
        ? `Verification updated for ${vendor.display_name}: ${decision.notes}`
        : `Verification status for ${vendor.display_name} is now ${decision.targetStatus}.`,
      referenceType: 'vendor_profile',
      referenceId: vendorObjId,
    }),
  ]);

  return {
    vendor: await col('vendor_profiles').findOne({ _id: vendorObjId }),
    verification: await col('vendor_verifications').findOne({ vendor_id: vendorObjId }),
  };
}

export async function toggleVendorFeatured(
  auth: AuthContext,
  vendorId: string,
  input: { is_featured: boolean; featured_days?: number },
  ipAddress?: string
) {
  const vendorObjId = parseObjectId(vendorId, 'vendorId');
  const vendor = await col('vendor_profiles').findOne({ _id: vendorObjId });
  if (!vendor) throw AppError.notFound('Vendor not found');

  const featuredUntil = input.is_featured
    ? new Date(Date.now() + (input.featured_days ?? 30) * 86400 * 1000)
    : null;

  await col('vendor_profiles').updateOne(
    { _id: vendorObjId },
    { $set: { is_featured: input.is_featured, featured_until: featuredUntil, updated_at: new Date() } }
  );

  await recordAuditLog({
    actorId: auth.userId,
    actorRole: auth.platformRole,
    action: input.is_featured ? 'vendor.featured.enabled' : 'vendor.featured.disabled',
    entityType: 'vendor_profile',
    entityId: vendorObjId.toHexString(),
    previousValues: { is_featured: vendor.is_featured },
    newValues: { is_featured: input.is_featured, featured_until: featuredUntil },
    ipAddress,
  });

  return col('vendor_profiles').findOne({ _id: vendorObjId });
}
