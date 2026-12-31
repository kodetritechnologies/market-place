import { ObjectId } from 'mongodb';
import { AppError } from '../../constants/messages.js';
import { ModerationStatus } from '../../constants/roles.js';
import { parseObjectId } from '../../helpers/objectId.helper.js';
import { getPagination, paginatedResult } from '../../helpers/pagination.helper.js';
import { AuthContext } from '../../middlewares/auth.middleware.js';
import { col } from '../../models/collections.js';
import { recordAuditLog } from '../common/audit.service.js';
import { createNotification } from '../common/notification.service.js';

export async function listAdminReviews(query: { page?: number; limit?: number; status?: string }) {
  const { page, limit, skip } = getPagination(query);
  const filter: Record<string, unknown> = {};
  if (query.status) filter.moderation_status = query.status;
  const [items, total] = await Promise.all([
    col('reviews').find(filter).sort({ created_at: -1 }).skip(skip).limit(limit).toArray(),
    col('reviews').countDocuments(filter),
  ]);
  return paginatedResult(items, total, page, limit);
}

export async function moderateAdminReview(
  auth: AuthContext,
  reviewId: string,
  input: { moderation_status: ModerationStatus; notes?: string }
) {
  const id = parseObjectId(reviewId, 'reviewId');
  const review = await col('reviews').findOne({ _id: id });
  if (!review) throw AppError.notFound('Review not found');

  await col('reviews').updateOne(
    { _id: id },
    { $set: { moderation_status: input.moderation_status, moderated_by: auth.userId, updated_at: new Date() } }
  );

  // Recalculate vendor aggregate rating from approved reviews
  const stats = await col('reviews')
    .aggregate([
      { $match: { vendor_id: review.vendor_id, moderation_status: 'approved' } },
      { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } },
    ])
    .toArray();
  const avg = stats[0]?.avg ? Number(stats[0].avg.toFixed(2)) : 0;
  const count = stats[0]?.count ?? 0;
  await col('vendor_profiles').updateOne(
    { _id: review.vendor_id },
    { $set: { average_rating: avg, rating_count: count, updated_at: new Date() } }
  );

  await recordAuditLog({
    actorId: auth.userId,
    actorRole: auth.platformRole,
    action: `review.moderated.${input.moderation_status}`,
    entityType: 'review',
    entityId: id.toHexString(),
    newValues: { moderation_status: input.moderation_status, notes: input.notes ?? null },
  });

  return col('reviews').findOne({ _id: id });
}

export async function listAdminPortfolio(query: { page?: number; limit?: number; status?: string }) {
  const { page, limit, skip } = getPagination(query);
  const filter: Record<string, unknown> = {};
  if (query.status) filter.moderation_status = query.status;
  const [items, total] = await Promise.all([
    col('vendor_portfolio').find(filter).sort({ created_at: -1 }).skip(skip).limit(limit).toArray(),
    col('vendor_portfolio').countDocuments(filter),
  ]);
  return paginatedResult(items, total, page, limit);
}

export async function moderateAdminPortfolio(
  auth: AuthContext,
  itemId: string,
  input: { moderation_status: ModerationStatus; notes?: string }
) {
  const id = parseObjectId(itemId, 'itemId');
  const existing = await col('vendor_portfolio').findOne({ _id: id });
  if (!existing) throw AppError.notFound('Portfolio item not found');
  await col('vendor_portfolio').updateOne(
    { _id: id },
    { $set: { moderation_status: input.moderation_status, moderation_notes: input.notes ?? null, updated_at: new Date() } }
  );
  await recordAuditLog({
    actorId: auth.userId,
    actorRole: auth.platformRole,
    action: `portfolio.moderated.${input.moderation_status}`,
    entityType: 'vendor_portfolio',
    entityId: id.toHexString(),
  });
  return col('vendor_portfolio').findOne({ _id: id });
}

export async function listAdminDisputes(query: { page?: number; limit?: number; status?: string }) {
  const { page, limit, skip } = getPagination(query);
  const filter: Record<string, unknown> = {};
  if (query.status) filter.status = query.status;
  const [items, total] = await Promise.all([
    col('disputes').find(filter).sort({ created_at: -1 }).skip(skip).limit(limit).toArray(),
    col('disputes').countDocuments(filter),
  ]);
  return paginatedResult(items, total, page, limit);
}

export async function updateAdminDispute(
  auth: AuthContext,
  disputeId: string,
  input: { status: 'open' | 'investigating' | 'resolved' | 'closed'; resolution?: string }
) {
  const id = parseObjectId(disputeId, 'disputeId');
  const existing = await col('disputes').findOne({ _id: id });
  if (!existing) throw AppError.notFound('Dispute not found');
  await col('disputes').updateOne(
    { _id: id },
    {
      $set: {
        status: input.status,
        resolution: input.resolution ?? existing.resolution ?? null,
        assigned_admin: auth.userId,
        updated_at: new Date(),
      },
    }
  );
  await recordAuditLog({
    actorId: auth.userId,
    actorRole: auth.platformRole,
    action: `dispute.status.${input.status}`,
    entityType: 'dispute',
    entityId: id.toHexString(),
    newValues: input,
  });
  return col('disputes').findOne({ _id: id });
}

export async function listAdminSupportTickets(query: { page?: number; limit?: number; status?: string }) {
  const { page, limit, skip } = getPagination(query);
  const filter: Record<string, unknown> = {};
  if (query.status) filter.status = query.status;
  const [items, total] = await Promise.all([
    col('support_tickets').find(filter).sort({ created_at: -1 }).skip(skip).limit(limit).toArray(),
    col('support_tickets').countDocuments(filter),
  ]);
  return paginatedResult(items, total, page, limit);
}

export async function updateAdminSupportTicket(
  auth: AuthContext,
  ticketId: string,
  input: { status: 'open' | 'in_progress' | 'resolved' | 'closed'; resolution_notes?: string }
) {
  const id = parseObjectId(ticketId, 'ticketId');
  const existing = await col('support_tickets').findOne({ _id: id });
  if (!existing) throw AppError.notFound('Support ticket not found');
  await col('support_tickets').updateOne(
    { _id: id },
    {
      $set: {
        status: input.status,
        resolution_notes: input.resolution_notes ?? existing.resolution_notes ?? null,
        assigned_admin: auth.userId,
        updated_at: new Date(),
      },
    }
  );
  return col('support_tickets').findOne({ _id: id });
}

export async function listAdminCms() {
  return col('cms_contents').find().sort({ category: 1, updated_at: -1 }).toArray();
}

export async function upsertAdminCms(
  auth: AuthContext,
  input: {
    slug: string;
    title: string;
    category: 'guide' | 'about' | 'faq' | 'policy' | 'editorial';
    summary: string;
    body: string;
    status: 'published' | 'draft';
    is_editorial: boolean;
  }
) {
  const now = new Date();
  const existing = await col('cms_contents').findOne({ slug: input.slug });
  if (existing) {
    await col('cms_contents').updateOne(
      { _id: existing._id },
      {
        $set: {
          ...input,
          updated_by: auth.userId,
          published_at: input.status === 'published' ? existing.published_at ?? now : null,
          updated_at: now,
        },
      }
    );
    return col('cms_contents').findOne({ _id: existing._id });
  }
  const doc = {
    _id: new ObjectId(),
    ...input,
    updated_by: auth.userId,
    published_at: input.status === 'published' ? now : null,
    created_at: now,
    updated_at: now,
  };
  await col('cms_contents').insertOne(doc);
  return doc;
}

export async function broadcastAdminNotification(
  auth: AuthContext,
  input: { title: string; message: string; target_role: 'all' | 'customer' | 'vendor' }
) {
  let userIds: ObjectId[] = [];
  if (input.target_role === 'vendor') {
    const vendors = await col('vendor_profiles').find().toArray();
    userIds = vendors.map((v) => v.owner_user_id);
  } else if (input.target_role === 'customer') {
    const customers = await col('users').find({ platform_role: 'customer', status: 'active' }).toArray();
    userIds = customers.map((u) => u._id);
  } else {
    const users = await col('users').find({ status: 'active' }).toArray();
    userIds = users.map((u) => u._id);
  }

  const uniqueIds = Array.from(new Set(userIds.map((id) => id.toHexString())));
  await Promise.all(
    uniqueIds.map((uid) =>
      createNotification({
        userId: uid,
        type: 'platform_announcement',
        title: input.title,
        message: input.message,
      })
    )
  );

  await recordAuditLog({
    actorId: auth.userId,
    actorRole: auth.platformRole,
    action: 'notification.broadcast',
    entityType: 'notification',
    entityId: 'broadcast',
    newValues: { recipients: uniqueIds.length, target_role: input.target_role },
  });

  return { delivered_count: uniqueIds.length };
}

export async function listAdminAuditLogs(query: { page?: number; limit?: number }) {
  const { page, limit, skip } = getPagination(query);
  const [items, total] = await Promise.all([
    col('audit_logs').find().sort({ timestamp: -1 }).skip(skip).limit(limit).toArray(),
    col('audit_logs').countDocuments(),
  ]);
  return paginatedResult(items, total, page, limit);
}

export async function listAdminRoles() {
  return col('roles').find().sort({ scope: 1, name: 1 }).toArray();
}

const SECRET_SETTING_KEYS = new Set(['razorpay_key_secret', 'razorpay_webhook_secret']);

function isSecretSettingKey(key: string): boolean {
  if (SECRET_SETTING_KEYS.has(key)) return true;
  return /_(secret|salt_key|api_secret|private_key)$/i.test(key);
}

export async function listAdminSettings() {
  const docs = await col('platform_settings').find().sort({ key: 1 }).toArray();
  return docs.map((d) => {
    if (isSecretSettingKey(d.key)) {
      const hasValue = Boolean(String(d.value ?? '').trim());
      return {
        ...d,
        value: hasValue ? '••••••••' : '',
        is_secret: true,
        is_configured: hasValue,
      };
    }
    return d;
  });
}

export async function updateAdminSetting(
  auth: AuthContext,
  input: { key: string; value: unknown; description?: string }
) {
  const now = new Date();
  const isSecret = isSecretSettingKey(input.key);
  await col('platform_settings').updateOne(
    { key: input.key },
    {
      $set: {
        value: input.value,
        ...(input.description ? { description: input.description } : {}),
        updated_by: auth.userId,
        updated_at: now,
      },
      $setOnInsert: { _id: new ObjectId(), key: input.key },
    },
    { upsert: true }
  );
  await recordAuditLog({
    actorId: auth.userId,
    actorRole: auth.platformRole,
    action: 'setting.updated',
    entityType: 'platform_setting',
    entityId: input.key,
    newValues: { value: isSecret ? '[REDACTED]' : input.value },
  });
  const saved = await col('platform_settings').findOne({ key: input.key });
  if (saved && isSecret) {
    const hasValue = Boolean(String(saved.value ?? '').trim());
    return { ...saved, value: hasValue ? '••••••••' : '', is_secret: true, is_configured: hasValue };
  }
  return saved;
}

export async function getAdminNavigation() {
  const doc = await col('platform_settings').findOne({ key: 'cms_navigations' });
  if (!doc || !Array.isArray(doc.value)) {
    return { navigations: null, is_default: true, updated_at: null };
  }
  return {
    navigations: doc.value,
    is_default: false,
    updated_at: doc.updated_at ?? null,
  };
}

export async function saveAdminNavigation(
  auth: AuthContext,
  input: {
    navigations: Array<{
      id: string;
      name: string;
      slug: string;
      is_active?: boolean;
      created_at?: string;
      items: Array<{ id: string; label: string; href: string; open_in_new_tab?: boolean; is_active?: boolean }>;
    }>;
  }
) {
  const now = new Date();
  const normalizedNavigations = input.navigations.map((nav) => ({
    ...nav,
    created_at: nav.created_at || now.toISOString(),
  }));
  await col('platform_settings').updateOne(
    { key: 'cms_navigations' },
    {
      $set: {
        value: normalizedNavigations,
        description: 'CMS navigation groups (name, slug, items)',
        updated_by: auth.userId,
        updated_at: now,
      },
      $setOnInsert: { _id: new ObjectId(), key: 'cms_navigations' },
    },
    { upsert: true }
  );

  await recordAuditLog({
    actorId: auth.userId,
    actorRole: auth.platformRole,
    action: 'cms.navigation.updated',
    entityType: 'platform_setting',
    entityId: 'cms_navigations',
    newValues: { count: normalizedNavigations.length },
  });

  return {
    navigations: normalizedNavigations,
    is_default: false,
    updated_at: now,
  };
}
