import { ObjectId } from 'mongodb';
import { getPagination, paginatedResult } from '../../helpers/pagination.helper.js';
import { parseObjectId, tryParseObjectId } from '../../helpers/objectId.helper.js';
import { col } from '../../models/collections.js';

export async function createNotification(input: {
  userId: ObjectId | string;
  type: string;
  title: string;
  message: string;
  referenceType?: string;
  referenceId?: ObjectId | string | null;
  channel?: 'in_app' | 'email' | 'push' | 'whatsapp';
}): Promise<void> {
  const userObjId = input.userId instanceof ObjectId ? input.userId : parseObjectId(input.userId, 'userId');
  const refObjId =
    input.referenceId instanceof ObjectId
      ? input.referenceId
      : typeof input.referenceId === 'string'
        ? tryParseObjectId(input.referenceId)
        : null;

  await col('notifications').insertOne({
    _id: new ObjectId(),
    user_id: userObjId,
    type: input.type,
    title: input.title,
    message: input.message,
    reference_type: input.referenceType,
    reference_id: refObjId,
    channel: input.channel ?? 'in_app',
    read_at: null,
    created_at: new Date(),
  });
}

export async function listUserNotifications(userId: string, query: { page?: number; limit?: number; unread_only?: boolean }) {
  const userObjId = parseObjectId(userId, 'userId');
  const { page, limit, skip } = getPagination(query);
  const filter: Record<string, unknown> = { user_id: userObjId };
  if (query.unread_only) filter.read_at = null;

  const [items, total, unreadCount] = await Promise.all([
    col('notifications').find(filter).sort({ created_at: -1 }).skip(skip).limit(limit).toArray(),
    col('notifications').countDocuments(filter),
    col('notifications').countDocuments({ user_id: userObjId, read_at: null }),
  ]);

  return { ...paginatedResult(items, total, page, limit), unread_count: unreadCount };
}

export async function markNotificationRead(userId: string, notificationId: string) {
  const userObjId = parseObjectId(userId, 'userId');
  const notifObjId = parseObjectId(notificationId, 'notificationId');
  const now = new Date();
  await col('notifications').updateOne({ _id: notifObjId, user_id: userObjId }, { $set: { read_at: now } });
  return { read: true, read_at: now };
}

export async function markAllNotificationsRead(userId: string) {
  const userObjId = parseObjectId(userId, 'userId');
  const now = new Date();
  const res = await col('notifications').updateMany({ user_id: userObjId, read_at: null }, { $set: { read_at: now } });
  return { updated_count: res.modifiedCount };
}
