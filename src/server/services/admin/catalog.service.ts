import { ObjectId } from 'mongodb';
import { AppError } from '../../constants/messages.js';
import { parseObjectId, tryParseObjectId } from '../../helpers/objectId.helper.js';
import { getPagination, paginatedResult } from '../../helpers/pagination.helper.js';
import { slugify } from '../../helpers/slug.helper.js';
import { AuthContext } from '../../middlewares/auth.middleware.js';
import { col } from '../../models/collections.js';
import { recordAuditLog } from '../common/audit.service.js';

export async function listAdminCategories(query: { page?: number; limit?: number; q?: string }) {
  const { page, limit, skip } = getPagination({ page: query.page, limit: query.limit ?? 100 });
  const filter: Record<string, unknown> = {};
  if (query.q) filter.name = { $regex: query.q, $options: 'i' };

  const [items, total] = await Promise.all([
    col('categories').find(filter).sort({ sort_order: 1, name: 1 }).skip(skip).limit(limit).toArray(),
    col('categories').countDocuments(filter),
  ]);
  return paginatedResult(items, total, page, limit);
}

export async function createAdminCategory(
  auth: AuthContext,
  input: {
    name: string;
    slug?: string;
    parent_id?: string | null;
    description: string;
    icon: string;
    default_commission_bps: number;
    sort_order: number;
    status: 'active' | 'inactive';
  }
) {
  const slug = slugify(input.slug ?? input.name);
  const dup = await col('categories').findOne({ slug });
  if (dup) throw AppError.conflict(`Category slug "${slug}" already exists`);

  const doc = {
    _id: new ObjectId(),
    name: input.name,
    slug,
    parent_id: input.parent_id ? parseObjectId(input.parent_id, 'parent_id') : null,
    description: input.description,
    icon: input.icon,
    default_commission_bps: input.default_commission_bps,
    status: input.status,
    sort_order: input.sort_order,
    created_at: new Date(),
    updated_at: new Date(),
  };

  await col('categories').insertOne(doc);
  await recordAuditLog({
    actorId: auth.userId,
    actorRole: auth.platformRole,
    action: 'category.created',
    entityType: 'category',
    entityId: doc._id.toHexString(),
    newValues: { name: doc.name, slug: doc.slug },
  });
  return doc;
}

export async function updateAdminCategory(
  auth: AuthContext,
  categoryId: string,
  input: Partial<{
    name: string;
    slug: string;
    parent_id: string | null;
    description: string;
    icon: string;
    default_commission_bps: number;
    sort_order: number;
    status: 'active' | 'inactive';
  }>
) {
  const id = parseObjectId(categoryId, 'categoryId');
  const existing = await col('categories').findOne({ _id: id });
  if (!existing) throw AppError.notFound('Category not found');

  const updateFields: Record<string, unknown> = { updated_at: new Date() };
  if (input.name !== undefined) updateFields.name = input.name;
  if (input.slug !== undefined) updateFields.slug = slugify(input.slug);
  if (input.parent_id !== undefined) updateFields.parent_id = tryParseObjectId(input.parent_id);
  if (input.description !== undefined) updateFields.description = input.description;
  if (input.icon !== undefined) updateFields.icon = input.icon;
  if (input.default_commission_bps !== undefined) updateFields.default_commission_bps = input.default_commission_bps;
  if (input.sort_order !== undefined) updateFields.sort_order = input.sort_order;
  if (input.status !== undefined) updateFields.status = input.status;

  await col('categories').updateOne({ _id: id }, { $set: updateFields });
  await recordAuditLog({
    actorId: auth.userId,
    actorRole: auth.platformRole,
    action: 'category.updated',
    entityType: 'category',
    entityId: id.toHexString(),
    newValues: updateFields,
  });
  return col('categories').findOne({ _id: id });
}

export async function listAdminLocations(query: { page?: number; limit?: number; q?: string }) {
  const { page, limit, skip } = getPagination({ page: query.page, limit: query.limit ?? 100 });
  const filter: Record<string, unknown> = {};
  if (query.q) {
    filter.$or = [
      { name: { $regex: query.q, $options: 'i' } },
      { city: { $regex: query.q, $options: 'i' } },
      { state: { $regex: query.q, $options: 'i' } },
    ];
  }
  const [items, total] = await Promise.all([
    col('locations').find(filter).sort({ is_active_launch: -1, sort_order: 1, name: 1 }).skip(skip).limit(limit).toArray(),
    col('locations').countDocuments(filter),
  ]);
  return paginatedResult(items, total, page, limit);
}

export async function createAdminLocation(
  auth: AuthContext,
  input: {
    name: string;
    slug?: string;
    city: string;
    state: string;
    country: string;
    type: 'city' | 'locality';
    parent_city_id?: string | null;
    lng?: number;
    lat?: number;
    is_active_launch: boolean;
    status: 'active' | 'inactive';
    sort_order: number;
  }
) {
  const slug = slugify(input.slug ?? `${input.name}-${input.city}`);
  const dup = await col('locations').findOne({ slug });
  if (dup) throw AppError.conflict(`Location slug "${slug}" already exists`);

  const doc = {
    _id: new ObjectId(),
    name: input.name,
    slug,
    city: input.city,
    state: input.state,
    country: input.country,
    type: input.type,
    parent_city_id: tryParseObjectId(input.parent_city_id),
    coordinates:
      typeof input.lng === 'number' && typeof input.lat === 'number'
        ? { type: 'Point' as const, coordinates: [input.lng, input.lat] as [number, number] }
        : undefined,
    is_active_launch: input.is_active_launch,
    status: input.status,
    sort_order: input.sort_order,
    created_at: new Date(),
  };

  await col('locations').insertOne(doc);
  await recordAuditLog({
    actorId: auth.userId,
    actorRole: auth.platformRole,
    action: 'location.created',
    entityType: 'location',
    entityId: doc._id.toHexString(),
    newValues: { name: doc.name, city: doc.city },
  });
  return doc;
}

export async function updateAdminLocation(auth: AuthContext, locationId: string, input: Record<string, unknown>) {
  const id = parseObjectId(locationId, 'locationId');
  const existing = await col('locations').findOne({ _id: id });
  if (!existing) throw AppError.notFound('Location not found');

  const updates: Record<string, unknown> = {};
  for (const key of ['name', 'city', 'state', 'country', 'type', 'is_active_launch', 'status', 'sort_order']) {
    if (input[key] !== undefined) updates[key] = input[key];
  }
  await col('locations').updateOne({ _id: id }, { $set: updates });
  await recordAuditLog({
    actorId: auth.userId,
    actorRole: auth.platformRole,
    action: 'location.updated',
    entityType: 'location',
    entityId: id.toHexString(),
    newValues: updates,
  });
  return col('locations').findOne({ _id: id });
}

export async function listAdminServices(query: { page?: number; limit?: number; q?: string }) {
  const { page, limit, skip } = getPagination(query);
  const filter: Record<string, unknown> = {};
  if (query.q) filter.title = { $regex: query.q, $options: 'i' };

  const [services, total] = await Promise.all([
    col('vendor_services').find(filter).sort({ created_at: -1 }).skip(skip).limit(limit).toArray(),
    col('vendor_services').countDocuments(filter),
  ]);
  const vendorIds = Array.from(new Set(services.map((s) => s.vendor_id)));
  const vendors = vendorIds.length ? await col('vendor_profiles').find({ _id: { $in: vendorIds } }).toArray() : [];
  const enriched = services.map((s) => ({
    ...s,
    vendor_name: vendors.find((v) => v._id.equals(s.vendor_id))?.display_name ?? 'Vendor',
  }));
  return paginatedResult(enriched, total, page, limit);
}

export async function updateAdminServiceStatus(auth: AuthContext, serviceId: string, status: 'active' | 'inactive' | 'archived') {
  const id = parseObjectId(serviceId, 'serviceId');
  const existing = await col('vendor_services').findOne({ _id: id });
  if (!existing) throw AppError.notFound('Service not found');
  await col('vendor_services').updateOne({ _id: id }, { $set: { status, updated_at: new Date() } });
  await recordAuditLog({
    actorId: auth.userId,
    actorRole: auth.platformRole,
    action: `service.status.${status}`,
    entityType: 'vendor_service',
    entityId: id.toHexString(),
  });
  return col('vendor_services').findOne({ _id: id });
}
