import { ObjectId } from 'mongodb';
import { getPagination, paginatedResult } from '../../helpers/pagination.helper.js';
import { tryParseObjectId } from '../../helpers/objectId.helper.js';
import { col } from '../../models/collections.js';

export async function getCategoryTree() {
  const all = await col('categories')
    .find({ status: 'active' })
    .sort({ sort_order: 1, name: 1 })
    .toArray();

  const parents = all.filter((c) => c.parent_id === null);
  const childrenMap = new Map<string, typeof all>();
  for (const cat of all) {
    if (cat.parent_id) {
      const pid = cat.parent_id.toHexString();
      const arr = childrenMap.get(pid) ?? [];
      arr.push(cat);
      childrenMap.set(pid, arr);
    }
  }

  return {
    categories: parents.map((p) => ({
      ...p,
      subcategories: childrenMap.get(p._id.toHexString()) ?? [],
    })),
    flat: all,
  };
}

export async function listPublicLocations() {
  const items = await col('locations')
    .find({ status: 'active' })
    .sort({ is_active_launch: -1, sort_order: 1, name: 1 })
    .toArray();
  return {
    launch_city: 'Indore',
    launch_localities: items.filter((l) => l.city === 'Indore' && l.type === 'locality'),
    cities: items.filter((l) => l.type === 'city'),
    all: items,
  };
}

export async function searchApprovedVendors(query: {
  q?: string;
  category?: string;
  subcategory?: string;
  city?: string;
  locality?: string;
  date?: string;
  pricing_model?: string;
  min_price_paise?: number;
  max_price_paise?: number;
  min_rating?: number;
  verified_only?: string;
  featured?: string;
  sort?: string;
  page?: number;
  limit?: number;
}) {
  const { page, limit, skip } = getPagination(query);

  // Critical marketplace invariant: unapproved/unverified/inactive vendors NEVER appear publicly
  const vendorFilter: Record<string, unknown> = {
    verification_status: 'approved',
    status: 'active',
  };

  if (query.q) {
    vendorFilter.$or = [
      { display_name: { $regex: query.q, $options: 'i' } },
      { description: { $regex: query.q, $options: 'i' } },
      { primary_city_name: { $regex: query.q, $options: 'i' } },
    ];
  }
  if (query.city) {
    vendorFilter.primary_city_name = { $regex: `^${query.city.trim()}$`, $options: 'i' };
  }
  if (query.min_rating !== undefined) {
    vendorFilter.average_rating = { $gte: query.min_rating };
  }
  if (query.featured === 'true') {
    vendorFilter.is_featured = true;
  }

  // Filter by category / subcategory slug or id
  const catSlugOrId = query.subcategory ?? query.category;
  if (catSlugOrId) {
    const maybeId = tryParseObjectId(catSlugOrId);
    const catDoc = maybeId
      ? await col('categories').findOne({ _id: maybeId, status: 'active' })
      : await col('categories').findOne({ slug: catSlugOrId, status: 'active' });

    if (!catDoc) {
      return paginatedResult([], 0, page, limit);
    }

    const childCats = await col('categories').find({ parent_id: catDoc._id, status: 'active' }).toArray();
    const matchCatIds = [catDoc._id, ...childCats.map((c) => c._id)];

    const [vcRows, svcRows] = await Promise.all([
      col('vendor_categories').find({ category_id: { $in: matchCatIds }, status: 'active' }).toArray(),
      col('vendor_services')
        .find({ $or: [{ category_id: { $in: matchCatIds } }, { subcategory_id: { $in: matchCatIds } }], status: 'active' })
        .toArray(),
    ]);

    const matchingVendorIds = Array.from(
      new Set([...vcRows.map((r) => r.vendor_id.toHexString()), ...svcRows.map((s) => s.vendor_id.toHexString())])
    ).map((id) => new ObjectId(id));

    if (matchingVendorIds.length === 0) {
      return paginatedResult([], 0, page, limit);
    }
    vendorFilter._id = { $in: matchingVendorIds };
  }

  // Filter by locality in service areas
  if (query.locality) {
    const areaRows = await col('vendor_service_areas')
      .find({ locality: { $regex: query.locality.trim(), $options: 'i' } })
      .toArray();
    const areaVendorIds = areaRows.map((a) => a.vendor_id);
    if (areaVendorIds.length === 0) return paginatedResult([], 0, page, limit);
    const prevIn = (vendorFilter._id as { $in?: ObjectId[] } | undefined)?.$in;
    vendorFilter._id = {
      $in: prevIn
        ? prevIn.filter((id) => areaVendorIds.some((a) => a.equals(id)))
        : areaVendorIds,
    };
  }

  // Filter by pricing model / budget range
  if (query.pricing_model || query.min_price_paise !== undefined || query.max_price_paise !== undefined) {
    const svcFilter: Record<string, unknown> = { status: 'active' };
    if (query.pricing_model) svcFilter.pricing_model = query.pricing_model;
    if (query.min_price_paise !== undefined || query.max_price_paise !== undefined) {
      const priceCond: Record<string, number> = {};
      if (query.min_price_paise !== undefined) priceCond.$gte = query.min_price_paise;
      if (query.max_price_paise !== undefined) priceCond.$lte = query.max_price_paise;
      svcFilter.base_price_paise = priceCond;
    }
    const matchingServices = await col('vendor_services').find(svcFilter).toArray();
    const svcVendorIds = matchingServices.map((s) => s.vendor_id);
    if (svcVendorIds.length === 0) return paginatedResult([], 0, page, limit);
    const prevIn = (vendorFilter._id as { $in?: ObjectId[] } | undefined)?.$in;
    vendorFilter._id = {
      $in: prevIn ? prevIn.filter((id) => svcVendorIds.some((sv) => sv.equals(id))) : svcVendorIds,
    };
  }

  // Exclude vendors whose availability_slots are confirmed / unavailable / personal_blocked / active tentative reservation on date
  if (query.date) {
    const now = new Date();
    const blockedSlots = await col('availability_slots')
      .find({
        slot_date: query.date,
        $or: [
          { status: { $in: ['confirmed', 'unavailable', 'personal_blocked'] } },
          { status: 'tentative_reservation', expires_at: { $gt: now } },
        ],
      })
      .toArray();
    if (blockedSlots.length > 0) {
      const blockedVendorIds = blockedSlots.map((s) => s.vendor_id);
      const existingIdFilter = (vendorFilter._id as Record<string, unknown>) ?? {};
      vendorFilter._id = { ...existingIdFilter, $nin: blockedVendorIds };
    }
  }

  let sortObj: Record<string, 1 | -1> = { is_featured: -1, average_rating: -1, rating_count: -1 };
  if (query.sort === 'rating') sortObj = { average_rating: -1, rating_count: -1 };
  else if (query.sort === 'price_asc') sortObj = { starting_price_paise: 1, average_rating: -1 };
  else if (query.sort === 'price_desc') sortObj = { starting_price_paise: -1, average_rating: -1 };
  else if (query.sort === 'newest') sortObj = { created_at: -1 };
  else if (query.sort === 'featured') sortObj = { is_featured: -1, rating_count: -1 };

  const [vendors, total] = await Promise.all([
    col('vendor_profiles').find(vendorFilter).sort(sortObj).skip(skip).limit(limit).toArray(),
    col('vendor_profiles').countDocuments(vendorFilter),
  ]);

  const vendorIds = vendors.map((v) => v._id);
  const [services, portfolio, serviceAreas] = vendorIds.length
    ? await Promise.all([
        col('vendor_services').find({ vendor_id: { $in: vendorIds }, status: 'active' }).toArray(),
        col('vendor_portfolio')
          .find({ vendor_id: { $in: vendorIds }, moderation_status: { $in: ['approved', 'pending'] } })
          .limit(50)
          .toArray(),
        col('vendor_service_areas').find({ vendor_id: { $in: vendorIds } }).toArray(),
      ])
    : [[], [], []];

  const items = vendors.map((v) => ({
    ...v,
    services: services.filter((s) => s.vendor_id.equals(v._id)),
    portfolio_preview: portfolio.filter((p) => p.vendor_id.equals(v._id)).slice(0, 3),
    service_areas: serviceAreas.filter((a) => a.vendor_id.equals(v._id)),
  }));

  return paginatedResult(items, total, page, limit);
}

export async function listPublicCms(category?: string) {
  const filter: Record<string, unknown> = { status: 'published' };
  if (category) filter.category = category;
  return col('cms_contents').find(filter).sort({ updated_at: -1 }).toArray();
}

export async function getPublicNavigation(slug = 'home') {
  const doc = await col('platform_settings').findOne({ key: 'cms_navigations' });
  const rawGroups = Array.isArray(doc?.value) ? doc.value : null;
  if (!rawGroups) {
    return { navigation: null, items: null, is_default: true };
  }

  const cleanSlug = slug.trim().toLowerCase();
  const group =
    rawGroups.find((g: any) => g && g.is_active !== false && String(g.slug ?? '').trim().toLowerCase() === cleanSlug) ||
    (cleanSlug === 'home' ? rawGroups.find((g: any) => g && g.is_active !== false) : null);

  if (!group) {
    return { navigation: null, items: null, is_default: true };
  }

  const activeItems = Array.isArray(group.items)
    ? group.items
        .filter((l: any) => l && l.is_active !== false && String(l.label ?? '').trim() && String(l.href ?? '').trim())
        .map((l: any) => ({
          id: String(l.id || l.label),
          label: String(l.label).trim(),
          href: String(l.href).trim(),
          open_in_new_tab: Boolean(l.open_in_new_tab),
          is_active: true,
        }))
    : [];

  return {
    navigation: {
      id: String(group.id || group.slug),
      name: String(group.name || '').trim(),
      slug: String(group.slug || '').trim(),
    },
    items: activeItems,
    is_default: false,
  };
}
