import { AppError } from '../../constants/messages.js';
import { parseObjectId } from '../../helpers/objectId.helper.js';
import { getPagination, paginatedResult } from '../../helpers/pagination.helper.js';
import { AuthContext } from '../../middlewares/auth.middleware.js';
import { col } from '../../models/collections.js';
import { recordAuditLog } from '../common/audit.service.js';

export async function listAdminUsers(query: {
  page?: number;
  limit?: number;
  q?: string;
  status?: string;
  platform_role?: string;
}) {
  const { page, limit, skip } = getPagination(query);
  const filter: Record<string, unknown> = {};
  if (query.status) filter.status = query.status;
  if (query.platform_role) filter.platform_role = query.platform_role;
  if (query.q) {
    filter.$or = [
      { full_name: { $regex: query.q, $options: 'i' } },
      { email: { $regex: query.q, $options: 'i' } },
      { mobile: { $regex: query.q, $options: 'i' } },
    ];
  }

  const [items, total] = await Promise.all([
    col('users')
      .find(filter, { projection: { password_hash: 0 } })
      .sort({ created_at: -1 })
      .skip(skip)
      .limit(limit)
      .toArray(),
    col('users').countDocuments(filter),
  ]);

  return paginatedResult(items, total, page, limit);
}

export async function updateAdminUserStatus(
  auth: AuthContext,
  userId: string,
  input: { status: 'active' | 'inactive' | 'suspended'; reason?: string },
  ipAddress?: string
) {
  const targetId = parseObjectId(userId, 'userId');
  const existing = await col('users').findOne({ _id: targetId });
  if (!existing) throw AppError.notFound('User not found');

  await col('users').updateOne(
    { _id: targetId },
    { $set: { status: input.status, updated_at: new Date() } }
  );

  await recordAuditLog({
    actorId: auth.userId,
    actorRole: auth.platformRole,
    action: `user.status.${input.status}`,
    entityType: 'user',
    entityId: targetId.toHexString(),
    previousValues: { status: existing.status },
    newValues: { status: input.status, reason: input.reason ?? null },
    ipAddress,
  });

  return col('users').findOne({ _id: targetId }, { projection: { password_hash: 0 } });
}
