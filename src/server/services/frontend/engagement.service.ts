import { ObjectId } from 'mongodb';
import { AppError } from '../../constants/messages.js';
import { parseObjectId, tryParseObjectId } from '../../helpers/objectId.helper.js';
import { generateCode } from '../../helpers/slug.helper.js';
import { AuthContext } from '../../middlewares/auth.middleware.js';
import { assertVendorAccess } from '../../middlewares/policy.middleware.js';
import { col } from '../../models/collections.js';
import { ConversationDoc } from '../../models/types.js';
import { createNotification } from '../common/notification.service.js';

export async function listUserConversations(auth: AuthContext) {
  const conversations = await col('conversations')
    .find({ participant_ids: auth.userId })
    .sort({ last_message_at: -1, created_at: -1 })
    .toArray();

  const participantIds = Array.from(
    new Set(conversations.flatMap((c) => c.participant_ids.map((id) => id.toHexString())))
  ).map((id) => new ObjectId(id));
  const users = participantIds.length
    ? await col('users').find({ _id: { $in: participantIds } }, { projection: { full_name: 1, email: 1 } }).toArray()
    : [];

  return {
    items: conversations.map((c) => ({
      ...c,
      participants: users.filter((u) => c.participant_ids.some((pid) => pid.equals(u._id))),
    })),
  };
}

export async function createOrFindConversation(
  auth: AuthContext,
  input: {
    vendor_id?: string;
    customer_user_id?: string;
    event_id?: string;
    booking_id?: string;
    quotation_id?: string;
    lead_id?: string;
    initial_message?: string;
  }
) {
  const participants = new Set<string>([auth.userId.toHexString()]);
  let vendorId: ObjectId | null = null;
  let customerUserId: ObjectId | null = tryParseObjectId(input.customer_user_id);

  if (input.vendor_id) {
    vendorId = parseObjectId(input.vendor_id, 'vendor_id');
    const vendor = await col('vendor_profiles').findOne({ _id: vendorId });
    if (!vendor) throw AppError.notFound('Vendor not found');
    participants.add(vendor.owner_user_id.toHexString());
    if (!customerUserId && !vendor.owner_user_id.equals(auth.userId)) {
      customerUserId = auth.userId;
    }
  }
  if (customerUserId) participants.add(customerUserId.toHexString());

  if (participants.size < 2) {
    throw AppError.badRequest('Conversation requires at least two participants');
  }

  const participantObjs = Array.from(participants).map((id) => new ObjectId(id));
  const eventId = tryParseObjectId(input.event_id);
  const bookingId = tryParseObjectId(input.booking_id);
  const quotationId = tryParseObjectId(input.quotation_id);
  const leadId = tryParseObjectId(input.lead_id);

  const existing = await col('conversations').findOne({
    participant_ids: { $all: participantObjs, $size: participantObjs.length },
    ...(bookingId ? { booking_id: bookingId } : {}),
  });

  const now = new Date();
  let conv = existing;
  if (!conv) {
    conv = {
      _id: new ObjectId(),
      participant_ids: participantObjs,
      event_id: eventId,
      booking_id: bookingId,
      quotation_id: quotationId,
      lead_id: leadId,
      vendor_id: vendorId,
      customer_user_id: customerUserId,
      conversation_type: bookingId ? 'booking' : quotationId ? 'quotation' : leadId ? 'lead' : 'general',
      last_message_preview: input.initial_message?.slice(0, 120),
      last_message_at: input.initial_message ? now : null,
      created_at: now,
    };
    await col('conversations').insertOne(conv);
  }

  if (input.initial_message) {
    await sendConversationMessage(auth, conv, {
      content: input.initial_message,
      message_type: 'text',
      attachment_references: [],
    });
  }

  return col('conversations').findOne({ _id: conv._id });
}

export async function listConversationMessages(conv: ConversationDoc) {
  const messages = await col('messages').find({ conversation_id: conv._id }).sort({ created_at: 1 }).toArray();
  return { conversation: conv, messages };
}

export async function sendConversationMessage(
  auth: AuthContext,
  conv: ConversationDoc,
  input: {
    content: string;
    message_type: 'text' | 'attachment';
    attachment_references: Array<{ name: string; url: string; mime_type?: string }>;
  }
) {
  const now = new Date();
  const msg = {
    _id: new ObjectId(),
    conversation_id: conv._id,
    sender_id: auth.userId,
    message_type: input.message_type,
    content: input.content,
    attachment_references: input.attachment_references,
    read_by: [auth.userId],
    created_at: now,
  };
  await col('messages').insertOne(msg);
  await col('conversations').updateOne(
    { _id: conv._id },
    { $set: { last_message_preview: input.content.slice(0, 140), last_message_at: now } }
  );

  for (const recipientId of conv.participant_ids) {
    if (!recipientId.equals(auth.userId)) {
      await createNotification({
        userId: recipientId,
        type: 'new_message',
        title: 'New message on AAYOJAN',
        message: input.content.slice(0, 120),
        referenceType: 'conversation',
        referenceId: conv._id,
      });
    }
  }

  return msg;
}

export async function createVerifiedReview(
  auth: AuthContext,
  input: {
    booking_id: string;
    rating: number;
    category_ratings: { service_quality: number; professionalism: number; communication: number; timeliness: number };
    comment: string;
    images: string[];
  }
) {
  const bookingId = parseObjectId(input.booking_id, 'booking_id');
  const booking = await col('bookings').findOne({ _id: bookingId });
  if (!booking) throw AppError.notFound('Booking not found');
  if (!booking.customer_user_id.equals(auth.userId)) {
    throw AppError.forbidden('Only the booking customer can submit a review');
  }
  // Critical verified-review invariant: strictly only completed bookings!
  if (booking.booking_status !== 'completed') {
    throw AppError.badRequest('Reviews can only be submitted after booking status is completed');
  }

  const existing = await col('reviews').findOne({ booking_id: booking._id });
  if (existing) throw AppError.conflict('You have already submitted a review for this booking');

  const now = new Date();
  const reviewDoc = {
    _id: new ObjectId(),
    booking_id: booking._id,
    customer_user_id: auth.userId,
    vendor_id: booking.vendor_id,
    rating: input.rating,
    category_ratings: input.category_ratings,
    comment: input.comment,
    images: input.images,
    moderation_status: 'approved' as const,
    created_at: now,
    updated_at: now,
  };

  await col('reviews').insertOne(reviewDoc);

  const stats = await col('reviews')
    .aggregate([
      { $match: { vendor_id: booking.vendor_id, moderation_status: 'approved' } },
      { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } },
    ])
    .toArray();
  await col('vendor_profiles').updateOne(
    { _id: booking.vendor_id },
    {
      $set: {
        average_rating: stats[0]?.avg ? Number(stats[0].avg.toFixed(2)) : input.rating,
        rating_count: stats[0]?.count ?? 1,
        updated_at: now,
      },
    }
  );

  return reviewDoc;
}

export async function respondToReview(auth: AuthContext, reviewId: string, vendorResponse: string) {
  const id = parseObjectId(reviewId, 'reviewId');
  const review = await col('reviews').findOne({ _id: id });
  if (!review) throw AppError.notFound('Review not found');
  await assertVendorAccess(auth, review.vendor_id);

  await col('reviews').updateOne(
    { _id: id },
    { $set: { vendor_response: vendorResponse, vendor_responded_at: new Date(), updated_at: new Date() } }
  );
  return col('reviews').findOne({ _id: id });
}

export async function reportReview(reviewId: string, reason: string) {
  const id = parseObjectId(reviewId, 'reviewId');
  const review = await col('reviews').findOne({ _id: id });
  if (!review) throw AppError.notFound('Review not found');
  await col('reviews').updateOne(
    { _id: id },
    { $set: { moderation_status: 'flagged', reported_reason: reason, updated_at: new Date() } }
  );
  return col('reviews').findOne({ _id: id });
}

export async function createBookingDispute(
  auth: AuthContext,
  input: { booking_id: string; category: string; reason: string; evidence: string[] }
) {
  const bookingId = parseObjectId(input.booking_id, 'booking_id');
  const booking = await col('bookings').findOne({ _id: bookingId });
  if (!booking) throw AppError.notFound('Booking not found');
  const vendor = await col('vendor_profiles').findOne({ _id: booking.vendor_id });
  if (!vendor) throw AppError.notFound('Vendor not found');

  const isCustomer = booking.customer_user_id.equals(auth.userId);
  const againstUserId = isCustomer ? vendor.owner_user_id : booking.customer_user_id;
  const now = new Date();

  const doc = {
    _id: new ObjectId(),
    booking_id: booking._id,
    raised_by: auth.userId,
    against_user_id: againstUserId,
    vendor_id: vendor._id,
    category: input.category,
    reason: input.reason,
    evidence: input.evidence,
    status: 'open' as const,
    created_at: now,
    updated_at: now,
  };
  await col('disputes').insertOne(doc);
  return doc;
}

export async function createSupportTicket(
  auth: AuthContext | undefined,
  input: { name?: string; email?: string; subject: string; category: string; description: string }
) {
  const user = auth ? await col('users').findOne({ _id: auth.userId }) : null;
  const now = new Date();
  const doc = {
    _id: new ObjectId(),
    ticket_number: generateCode('TKT'),
    user_id: auth?.userId ?? null,
    name: input.name ?? user?.full_name ?? 'Guest User',
    email: input.email ?? user?.email ?? 'support@aayojan.kodetri.com',
    subject: input.subject,
    category: input.category,
    description: input.description,
    status: 'open' as const,
    created_at: now,
    updated_at: now,
  };
  await col('support_tickets').insertOne(doc);
  return doc;
}

export async function listUserSupportTickets(auth: AuthContext) {
  return col('support_tickets').find({ user_id: auth.userId }).sort({ created_at: -1 }).toArray();
}
