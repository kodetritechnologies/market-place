import { ObjectId } from 'mongodb';
import { AppError } from '../../constants/messages.js';
import { parseObjectId, tryParseObjectId } from '../../helpers/objectId.helper.js';
import { getPagination, paginatedResult } from '../../helpers/pagination.helper.js';
import { AuthContext } from '../../middlewares/auth.middleware.js';
import { assertEventAccess } from '../../middlewares/policy.middleware.js';
import { col } from '../../models/collections.js';

export async function listUserEvents(auth: AuthContext, query: { page?: number; limit?: number; status?: string }) {
  const { page, limit, skip } = getPagination(query);
  const orgMemberships = await col('organization_members')
    .find({ user_id: auth.userId, status: 'active' })
    .toArray();
  const orgIds = orgMemberships.map((m) => m.organization_id);

  const accessFilter: Record<string, unknown> = {
    $or: [
      { customer_user_id: auth.userId },
      ...(orgIds.length > 0 ? [{ customer_organization_id: { $in: orgIds }, visibility: 'organization' }] : []),
    ],
  };
  if (query.status) accessFilter.status = query.status;

  const [items, total] = await Promise.all([
    col('events').find(accessFilter).sort({ event_date: 1, created_at: -1 }).skip(skip).limit(limit).toArray(),
    col('events').countDocuments(accessFilter),
  ]);
  return paginatedResult(items, total, page, limit);
}

export async function createEventWorkspace(
  auth: AuthContext,
  input: {
    event_name: string;
    event_type: string;
    event_date: string;
    start_time: string;
    end_time: string;
    venue: string;
    city_id?: string;
    city_name: string;
    locality?: string;
    guest_count: number;
    budget_paise: number;
    description: string;
    requirements_summary?: string;
    visibility: 'private' | 'organization';
  }
) {
  const now = new Date();
  const eventDoc = {
    _id: new ObjectId(),
    customer_user_id: auth.userId,
    customer_organization_id: input.visibility === 'organization' ? auth.activeOrganizationId : null,
    event_name: input.event_name,
    event_type: input.event_type,
    event_date: new Date(input.event_date),
    start_time: input.start_time,
    end_time: input.end_time,
    venue: input.venue,
    city_id: tryParseObjectId(input.city_id),
    city_name: input.city_name,
    locality: input.locality,
    guest_count: input.guest_count,
    budget_paise: input.budget_paise,
    description: input.description,
    requirements_summary: input.requirements_summary,
    visibility: input.visibility,
    timeline_items: [],
    status: 'planning' as const,
    created_at: now,
    updated_at: now,
  };
  await col('events').insertOne(eventDoc);
  return eventDoc;
}

export async function getEventWorkspaceDetail(auth: AuthContext, eventId: string) {
  const eventObjId = parseObjectId(eventId, 'eventId');
  const event = await assertEventAccess(auth, eventObjId);

  const [requirements, tasks, documents, bookings, leads, quotations, payments, reviews] = await Promise.all([
    col('event_requirements').find({ event_id: eventObjId }).toArray(),
    col('event_tasks').find({ event_id: eventObjId }).sort({ created_at: -1 }).toArray(),
    col('event_documents').find({ event_id: eventObjId }).sort({ created_at: -1 }).toArray(),
    col('bookings').find({ event_id: eventObjId }).sort({ created_at: -1 }).toArray(),
    col('event_leads').find({ event_id: eventObjId }).sort({ created_at: -1 }).toArray(),
    col('quotations').find({ event_id: eventObjId }).sort({ created_at: -1 }).toArray(),
    col('payments')
      .find({
        booking_id: {
          $in: (await col('bookings').find({ event_id: eventObjId }).toArray()).map((b) => b._id),
        },
      })
      .toArray(),
    col('reviews').find({ customer_user_id: event.customer_user_id }).toArray(),
  ]);

  const vendorIds = Array.from(
    new Set([...bookings.map((b) => b.vendor_id.toHexString()), ...quotations.map((q) => q.vendor_id.toHexString())])
  ).map((id) => new ObjectId(id));
  const vendors = vendorIds.length ? await col('vendor_profiles').find({ _id: { $in: vendorIds } }).toArray() : [];

  const totalCommittedPaise = bookings
    .filter((b) => !['cancelled', 'rejected'].includes(b.booking_status))
    .reduce((sum, b) => sum + b.price_snapshot.total_paise, 0);
  const totalPaidPaise = bookings.reduce((sum, b) => sum + b.payment_summary.paid_paise, 0);

  return {
    event,
    requirements,
    tasks,
    documents,
    bookings: bookings.map((b) => ({
      ...b,
      vendor_name: vendors.find((v) => v._id.equals(b.vendor_id))?.display_name ?? 'Vendor',
      has_review: reviews.some((r) => r.booking_id.equals(b._id)),
    })),
    leads,
    quotations: quotations.map((q) => ({
      ...q,
      vendor_name: vendors.find((v) => v._id.equals(q.vendor_id))?.display_name ?? 'Vendor',
    })),
    payments,
    budget_summary: {
      planned_budget_paise: event.budget_paise,
      committed_paise: totalCommittedPaise,
      paid_paise: totalPaidPaise,
      balance_paise: Math.max(0, totalCommittedPaise - totalPaidPaise),
    },
  };
}

export async function updateEventWorkspace(
  auth: AuthContext,
  eventId: string,
  input: Record<string, unknown>
) {
  const eventObjId = parseObjectId(eventId, 'eventId');
  await assertEventAccess(auth, eventObjId);

  const updates: Record<string, unknown> = { updated_at: new Date() };
  for (const field of [
    'event_name',
    'event_type',
    'start_time',
    'end_time',
    'venue',
    'city_name',
    'locality',
    'guest_count',
    'budget_paise',
    'description',
    'requirements_summary',
    'visibility',
    'status',
    'timeline_items',
  ]) {
    if (input[field] !== undefined) updates[field] = input[field];
  }
  if (typeof input.event_date === 'string') updates.event_date = new Date(input.event_date);
  if (typeof input.city_id === 'string') updates.city_id = tryParseObjectId(input.city_id);

  await col('events').updateOne({ _id: eventObjId }, { $set: updates });
  return col('events').findOne({ _id: eventObjId });
}

export async function addEventRequirement(
  auth: AuthContext,
  eventId: string,
  input: {
    category_id: string;
    service_description: string;
    expected_budget_paise: number;
    required_date: string;
    requirements: string;
  }
) {
  const eventObjId = parseObjectId(eventId, 'eventId');
  await assertEventAccess(auth, eventObjId);
  const categoryObjId = parseObjectId(input.category_id, 'category_id');
  const category = await col('categories').findOne({ _id: categoryObjId });
  if (!category) throw AppError.notFound('Category not found');

  const doc = {
    _id: new ObjectId(),
    event_id: eventObjId,
    category_id: categoryObjId,
    category_name: category.name,
    service_description: input.service_description,
    expected_budget_paise: input.expected_budget_paise,
    required_date: new Date(input.required_date),
    requirements: input.requirements,
    status: 'open' as const,
    created_at: new Date(),
  };
  await col('event_requirements').insertOne(doc);
  return doc;
}

export async function addEventTask(
  auth: AuthContext,
  eventId: string,
  input: {
    title: string;
    description?: string;
    assigned_to?: string | null;
    due_date?: string;
    status: 'pending' | 'in_progress' | 'done';
  }
) {
  const eventObjId = parseObjectId(eventId, 'eventId');
  await assertEventAccess(auth, eventObjId);
  const now = new Date();
  const doc = {
    _id: new ObjectId(),
    event_id: eventObjId,
    title: input.title,
    description: input.description,
    assigned_to: input.assigned_to ?? null,
    due_date: input.due_date ? new Date(input.due_date) : null,
    status: input.status,
    created_at: now,
    updated_at: now,
  };
  await col('event_tasks').insertOne(doc);
  return doc;
}

export async function updateEventTask(
  auth: AuthContext,
  eventId: string,
  taskId: string,
  input: Partial<{ title: string; description: string; assigned_to: string | null; due_date: string; status: 'pending' | 'in_progress' | 'done' }>
) {
  const eventObjId = parseObjectId(eventId, 'eventId');
  await assertEventAccess(auth, eventObjId);
  const taskObjId = parseObjectId(taskId, 'taskId');

  const updates: Record<string, unknown> = { updated_at: new Date() };
  if (input.title !== undefined) updates.title = input.title;
  if (input.description !== undefined) updates.description = input.description;
  if (input.assigned_to !== undefined) updates.assigned_to = input.assigned_to;
  if (input.status !== undefined) updates.status = input.status;
  if (input.due_date !== undefined) updates.due_date = new Date(input.due_date);

  await col('event_tasks').updateOne({ _id: taskObjId, event_id: eventObjId }, { $set: updates });
  return col('event_tasks').findOne({ _id: taskObjId });
}

export async function addEventDocument(
  auth: AuthContext,
  eventId: string,
  input: { title: string; file_reference: string; document_type: string }
) {
  const eventObjId = parseObjectId(eventId, 'eventId');
  await assertEventAccess(auth, eventObjId);
  const doc = {
    _id: new ObjectId(),
    event_id: eventObjId,
    title: input.title,
    file_reference: input.file_reference,
    uploaded_by: auth.userId,
    document_type: input.document_type,
    created_at: new Date(),
  };
  await col('event_documents').insertOne(doc);
  return doc;
}
