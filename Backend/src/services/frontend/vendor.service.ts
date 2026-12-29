import { ObjectId } from 'mongodb';
import { AppError } from '../../constants/messages.js';
import { parseObjectId, tryParseObjectId } from '../../helpers/objectId.helper.js';
import { uniqueSlug } from '../../helpers/slug.helper.js';
import { AuthContext } from '../../middlewares/auth.middleware.js';
import { isAdminContext } from '../../middlewares/admin.middleware.js';
import { col } from '../../models/collections.js';
import { VendorProfileDoc } from '../../models/types.js';
import { recordAuditLog } from '../common/audit.service.js';

async function syncVendorStartingPrice(vendorId: ObjectId) {
  const activeServices = await col('vendor_services').find({ vendor_id: vendorId, status: 'active' }).toArray();
  const activePackages = await col('service_packages').find({ vendor_id: vendorId, status: 'active' }).toArray();
  const prices = [
    ...activeServices.map((s) => s.base_price_paise).filter((p) => p > 0),
    ...activePackages.map((p) => p.price_paise).filter((p) => p > 0),
  ];
  const minPrice = prices.length > 0 ? Math.min(...prices) : null;
  await col('vendor_profiles').updateOne(
    { _id: vendorId },
    { $set: { starting_price_paise: minPrice, updated_at: new Date() } }
  );
}

export async function getVendorPublicOrOwnedDetail(identifier: string, auth?: AuthContext) {
  const objId = tryParseObjectId(identifier);
  const vendor = objId
    ? await col('vendor_profiles').findOne({ _id: objId })
    : await col('vendor_profiles').findOne({ slug: identifier });

  if (!vendor) throw AppError.notFound('Vendor not found');

  const isOwnerOrMember =
    auth &&
    (vendor.owner_user_id.equals(auth.userId) ||
      Boolean(
        await col('organization_members').findOne({
          organization_id: vendor.organization_id,
          user_id: auth.userId,
          status: 'active',
        })
      ));

  if ((vendor.verification_status !== 'approved' || vendor.status !== 'active') && !isAdminContext(auth) && !isOwnerOrMember) {
    throw AppError.notFound('Vendor profile is pending approval or unavailable');
  }

  const [services, packages, portfolio, serviceAreas, reviews, categoryLinks, bookedSlots] = await Promise.all([
    col('vendor_services').find({ vendor_id: vendor._id, status: 'active' }).toArray(),
    col('service_packages').find({ vendor_id: vendor._id, status: 'active' }).toArray(),
    col('vendor_portfolio').find({ vendor_id: vendor._id, moderation_status: { $in: ['approved', 'pending'] } }).toArray(),
    col('vendor_service_areas').find({ vendor_id: vendor._id }).toArray(),
    col('reviews').find({ vendor_id: vendor._id, moderation_status: 'approved' }).sort({ created_at: -1 }).limit(20).toArray(),
    col('vendor_categories').find({ vendor_id: vendor._id, status: 'active' }).toArray(),
    col('availability_slots')
      .find({
        vendor_id: vendor._id,
        status: { $in: ['confirmed', 'unavailable', 'personal_blocked', 'tentative_reservation'] },
      })
      .toArray(),
  ]);

  const catIds = categoryLinks.map((c) => c.category_id);
  const categories = catIds.length ? await col('categories').find({ _id: { $in: catIds } }).toArray() : [];

  // Similar verified approved vendors in same city or categories
  const similarVendors = await col('vendor_profiles')
    .find({
      _id: { $ne: vendor._id },
      verification_status: 'approved',
      status: 'active',
      primary_city_name: vendor.primary_city_name,
    })
    .sort({ average_rating: -1 })
    .limit(4)
    .toArray();

  return {
    vendor,
    categories,
    services: services.map((s) => ({
      ...s,
      packages: packages.filter((p) => p.service_id.equals(s._id)),
    })),
    portfolio,
    service_areas: serviceAreas,
    reviews,
    blocked_dates: bookedSlots.map((slot) => ({
      slot_date: slot.slot_date,
      status: slot.status,
    })),
    similar_vendors: similarVendors,
  };
}

export async function createOrUpdateVendorProfile(
  auth: AuthContext,
  input: {
    display_name?: string;
    vendor_type?: 'individual' | 'company';
    description?: string;
    experience_years?: number;
    primary_city_id?: string;
    primary_city_name?: string;
    logo?: string;
    cover_image?: string;
    category_ids?: string[];
    direct_booking_enabled?: boolean;
    service_area?: {
      city_name: string;
      locality: string;
      state: string;
      service_radius_km: number;
      travel_charges_paise: number;
      lng: number;
      lat: number;
    };
  },
  existingVendor?: VendorProfileDoc
) {
  const now = new Date();
  let vendor = existingVendor;

  if (!vendor) {
    if (!input.display_name || !input.description) {
      throw AppError.badRequest('display_name and description are required');
    }
    let orgId = auth.activeOrganizationId;
    if (!orgId) {
      orgId = new ObjectId();
      await col('organizations').insertOne({
        _id: orgId,
        name: input.display_name,
        slug: uniqueSlug(input.display_name),
        organization_type: input.vendor_type === 'individual' ? 'individual_vendor' : 'vendor_company',
        owner_user_id: auth.userId,
        status: 'active',
        created_at: now,
        updated_at: now,
      });
      const roleDoc = await col('roles').findOne({
        organization_id: null,
        name: input.vendor_type === 'individual' ? 'individual_vendor' : 'company_owner',
      });
      if (roleDoc) {
        await col('organization_members').insertOne({
          _id: new ObjectId(),
          organization_id: orgId,
          user_id: auth.userId,
          role_id: roleDoc._id,
          role_name: roleDoc.name,
          status: 'active',
          joined_at: now,
          created_at: now,
          updated_at: now,
        });
      }
    }

    const existingForOrg = await col('vendor_profiles').findOne({ organization_id: orgId });
    if (existingForOrg) {
      vendor = existingForOrg;
    } else {
      const cityId = tryParseObjectId(input.primary_city_id);
      const cityName = input.primary_city_name ?? 'Indore';
      const newVendor: VendorProfileDoc = {
        _id: new ObjectId(),
        organization_id: orgId,
        owner_user_id: auth.userId,
        vendor_type: input.vendor_type ?? 'company',
        display_name: input.display_name,
        slug: uniqueSlug(input.display_name),
        description: input.description,
        logo: input.logo ?? null,
        cover_image: input.cover_image ?? null,
        experience_years: input.experience_years ?? 1,
        verification_status: 'draft',
        average_rating: 0,
        rating_count: 0,
        starting_price_paise: null,
        primary_city_id: cityId,
        primary_city_name: cityName,
        response_metrics: { response_count: 0, avg_response_minutes: null, response_rate_pct: null },
        is_featured: false,
        direct_booking_enabled: input.direct_booking_enabled ?? true,
        status: 'active',
        created_at: now,
        updated_at: now,
      };
      await col('vendor_profiles').insertOne(newVendor);
      vendor = newVendor;
    }
  } else {
    const updates: Record<string, unknown> = { updated_at: now };
    for (const k of [
      'display_name',
      'vendor_type',
      'description',
      'experience_years',
      'primary_city_name',
      'logo',
      'cover_image',
      'direct_booking_enabled',
    ] as const) {
      if (input[k] !== undefined) updates[k] = input[k];
    }
    if (input.primary_city_id !== undefined) {
      updates.primary_city_id = tryParseObjectId(input.primary_city_id);
    }
    await col('vendor_profiles').updateOne({ _id: vendor._id }, { $set: updates });
    vendor = (await col('vendor_profiles').findOne({ _id: vendor._id }))!;
  }

  if (input.category_ids?.length) {
    const catIds = input.category_ids.map((id) => parseObjectId(id, 'category_id'));
    await col('vendor_categories').deleteMany({ vendor_id: vendor._id });
    await col('vendor_categories').insertMany(
      catIds.map((categoryId, idx) => ({
        _id: new ObjectId(),
        vendor_id: vendor!._id,
        category_id: categoryId,
        is_primary: idx === 0,
        status: 'active' as const,
        created_at: now,
      }))
    );
  }

  if (input.service_area) {
    const locationDoc = await col('locations').findOne({
      city: input.service_area.city_name,
      type: 'city',
    });
    await col('vendor_service_areas').insertOne({
      _id: new ObjectId(),
      vendor_id: vendor._id,
      city_id: locationDoc?._id ?? new ObjectId(),
      city_name: input.service_area.city_name,
      locality: input.service_area.locality,
      state: input.service_area.state,
      service_radius_km: input.service_area.service_radius_km,
      travel_charges_paise: input.service_area.travel_charges_paise,
      location: { type: 'Point', coordinates: [input.service_area.lng, input.service_area.lat] },
      created_at: now,
    });
  }

  return vendor;
}

export async function submitVendorVerification(
  auth: AuthContext,
  vendor: VendorProfileDoc,
  input: {
    documents: Array<{
      document_type:
        | 'identity_proof'
        | 'business_address_proof'
        | 'business_registration'
        | 'gst_certificate'
        | 'portfolio_evidence'
        | 'bank_payout_proof';
      title: string;
      file_reference: string;
      media_asset_id?: string | null;
    }>;
    bank_details: { account_holder_name: string; account_number_last4: string; ifsc_code: string; bank_name: string };
    gst_number?: string | null;
  }
) {
  const now = new Date();
  const previousStatus = vendor.verification_status;
  const submittedDocs = input.documents.map((d) => ({
    document_type: d.document_type,
    title: d.title,
    file_reference: d.file_reference,
    media_asset_id: tryParseObjectId(d.media_asset_id),
    uploaded_at: now,
  }));

  const auditEntry = {
    action: 'submitted' as const,
    actor_id: auth.userId,
    notes: 'Vendor submitted KYC and verification portfolio for review',
    previous_status: previousStatus,
    new_status: 'submitted' as const,
    timestamp: now,
  };

  const existing = await col('vendor_verifications').findOne({ vendor_id: vendor._id });
  if (existing) {
    await col('vendor_verifications').updateOne(
      { _id: existing._id },
      {
        $set: {
          submitted_documents: submittedDocs,
          document_type: submittedDocs[0].document_type,
          bank_details: input.bank_details,
          gst_number: input.gst_number ?? null,
          verification_status: 'submitted',
          submitted_at: now,
          updated_at: now,
        },
        $push: { audit_history: auditEntry },
      }
    );
  } else {
    await col('vendor_verifications').insertOne({
      _id: new ObjectId(),
      vendor_id: vendor._id,
      submitted_documents: submittedDocs,
      document_type: submittedDocs[0].document_type,
      bank_details: input.bank_details,
      gst_number: input.gst_number ?? null,
      verification_status: 'submitted',
      submitted_at: now,
      audit_history: [auditEntry],
      created_at: now,
      updated_at: now,
    });
  }

  await col('vendor_profiles').updateOne(
    { _id: vendor._id },
    { $set: { verification_status: 'submitted', updated_at: now } }
  );

  await recordAuditLog({
    actorId: auth.userId,
    actorRole: auth.platformRole,
    action: 'vendor.verification.submitted',
    entityType: 'vendor_profile',
    entityId: vendor._id.toHexString(),
    previousValues: { verification_status: previousStatus },
    newValues: { verification_status: 'submitted' },
  });

  return {
    verification_status: 'submitted',
    verification: await col('vendor_verifications').findOne({ vendor_id: vendor._id }),
  };
}

export async function addVendorServiceArea(
  vendor: VendorProfileDoc,
  input: {
    city_id?: string;
    city_name: string;
    locality: string;
    state: string;
    service_radius_km: number;
    travel_charges_paise: number;
    lng: number;
    lat: number;
  }
) {
  const cityDoc = input.city_id
    ? await col('locations').findOne({ _id: parseObjectId(input.city_id, 'city_id') })
    : await col('locations').findOne({ city: input.city_name, type: 'city' });

  const doc = {
    _id: new ObjectId(),
    vendor_id: vendor._id,
    city_id: cityDoc?._id ?? new ObjectId(),
    city_name: input.city_name,
    locality: input.locality,
    state: input.state,
    service_radius_km: input.service_radius_km,
    travel_charges_paise: input.travel_charges_paise,
    location: { type: 'Point' as const, coordinates: [input.lng, input.lat] as [number, number] },
    created_at: new Date(),
  };
  await col('vendor_service_areas').insertOne(doc);
  return doc;
}

export async function createVendorService(vendor: VendorProfileDoc, input: {
  category_id: string;
  subcategory_id?: string | null;
  title: string;
  description: string;
  pricing_model: any;
  base_price_paise: number;
  tax_rate_bps: number;
  pricing_disclosures?: string;
  status: 'active' | 'inactive' | 'archived';
}) {
  const now = new Date();
  const catObjId = parseObjectId(input.category_id, 'category_id');
  const doc = {
    _id: new ObjectId(),
    vendor_id: vendor._id,
    category_id: catObjId,
    subcategory_id: tryParseObjectId(input.subcategory_id),
    title: input.title,
    description: input.description,
    pricing_model: input.pricing_model,
    base_price_paise: input.base_price_paise,
    tax_rate_bps: input.tax_rate_bps,
    pricing_disclosures: input.pricing_disclosures,
    status: input.status,
    created_at: now,
    updated_at: now,
  };
  await col('vendor_services').insertOne(doc);
  await col('vendor_categories').updateOne(
    { vendor_id: vendor._id, category_id: catObjId },
    { $setOnInsert: { _id: new ObjectId(), vendor_id: vendor._id, category_id: catObjId, is_primary: false, status: 'active', created_at: now } },
    { upsert: true }
  );
  await syncVendorStartingPrice(vendor._id);
  return doc;
}

export async function updateVendorService(serviceId: string, vendor: VendorProfileDoc, input: Record<string, unknown>) {
  const id = parseObjectId(serviceId, 'serviceId');
  const updates: Record<string, unknown> = { updated_at: new Date() };
  for (const field of ['title', 'description', 'pricing_model', 'base_price_paise', 'tax_rate_bps', 'pricing_disclosures', 'status']) {
    if (input[field] !== undefined) updates[field] = input[field];
  }
  await col('vendor_services').updateOne({ _id: id, vendor_id: vendor._id }, { $set: updates });
  await syncVendorStartingPrice(vendor._id);
  return col('vendor_services').findOne({ _id: id });
}

export async function deleteVendorService(serviceId: string, vendor: VendorProfileDoc) {
  const id = parseObjectId(serviceId, 'serviceId');
  await col('vendor_services').updateOne({ _id: id, vendor_id: vendor._id }, { $set: { status: 'archived', updated_at: new Date() } });
  await syncVendorStartingPrice(vendor._id);
  return { deleted: true };
}

export async function createServicePackage(
  serviceId: string,
  vendor: VendorProfileDoc,
  input: {
    package_name: string;
    description: string;
    price_paise: number;
    pricing_unit: any;
    duration: string;
    professionals_count: number;
    inclusions: string[];
    exclusions: string[];
    deliverables: string[];
    additional_charges?: string;
    terms: string;
    tax_rate_bps: number;
    status: 'active' | 'inactive' | 'archived';
  }
) {
  const serviceObjId = parseObjectId(serviceId, 'serviceId');
  const service = await col('vendor_services').findOne({ _id: serviceObjId, vendor_id: vendor._id });
  if (!service) throw AppError.notFound('Service not found');

  const now = new Date();
  const doc = {
    _id: new ObjectId(),
    service_id: serviceObjId,
    vendor_id: vendor._id,
    ...input,
    created_at: now,
    updated_at: now,
  };
  await col('service_packages').insertOne(doc);
  await syncVendorStartingPrice(vendor._id);
  return doc;
}

export async function updateServicePackage(packageId: string, vendor: VendorProfileDoc, input: Record<string, unknown>) {
  const id = parseObjectId(packageId, 'packageId');
  const updates: Record<string, unknown> = { updated_at: new Date() };
  for (const field of [
    'package_name',
    'description',
    'price_paise',
    'pricing_unit',
    'duration',
    'professionals_count',
    'inclusions',
    'exclusions',
    'deliverables',
    'additional_charges',
    'terms',
    'tax_rate_bps',
    'status',
  ]) {
    if (input[field] !== undefined) updates[field] = input[field];
  }
  await col('service_packages').updateOne({ _id: id, vendor_id: vendor._id }, { $set: updates });
  await syncVendorStartingPrice(vendor._id);
  return col('service_packages').findOne({ _id: id });
}

export async function deleteServicePackage(packageId: string, vendor: VendorProfileDoc) {
  const id = parseObjectId(packageId, 'packageId');
  await col('service_packages').updateOne({ _id: id, vendor_id: vendor._id }, { $set: { status: 'archived', updated_at: new Date() } });
  await syncVendorStartingPrice(vendor._id);
  return { deleted: true };
}

export async function createVendorPortfolioItem(
  auth: AuthContext,
  vendor: VendorProfileDoc,
  input: {
    title: string;
    description: string;
    event_category: string;
    event_date?: string;
    event_location?: string;
    media_assets: Array<{ media_type: 'image' | 'video'; url: string; media_asset_id?: string | null; caption?: string }>;
  }
) {
  const now = new Date();
  const doc = {
    _id: new ObjectId(),
    vendor_id: vendor._id,
    title: input.title,
    description: input.description,
    media_assets: input.media_assets.map((m) => ({
      media_type: m.media_type,
      url: m.url,
      media_asset_id: tryParseObjectId(m.media_asset_id),
      caption: m.caption,
    })),
    event_category: input.event_category,
    event_date: input.event_date ? new Date(input.event_date) : null,
    event_location: input.event_location ?? null,
    moderation_status: 'approved' as const,
    uploaded_by: auth.userId,
    is_vendor_supplied: true as const,
    created_at: now,
    updated_at: now,
  };
  await col('vendor_portfolio').insertOne(doc);
  return doc;
}

export async function deleteVendorPortfolioItem(itemId: string, vendor: VendorProfileDoc) {
  const id = parseObjectId(itemId, 'itemId');
  await col('vendor_portfolio').deleteOne({ _id: id, vendor_id: vendor._id });
  return { deleted: true };
}

export async function listVendorCalendar(vendor: VendorProfileDoc) {
  const [slots, bookings, resources] = await Promise.all([
    col('availability_slots').find({ vendor_id: vendor._id }).sort({ slot_date: 1 }).toArray(),
    col('bookings').find({ vendor_id: vendor._id }).sort({ event_date: 1 }).toArray(),
    col('vendor_resources').find({ vendor_id: vendor._id }).toArray(),
  ]);
  return { slots, bookings, resources };
}

export async function updateCalendarSlot(
  vendor: VendorProfileDoc,
  input: {
    slot_date: string;
    status: 'unavailable' | 'personal_blocked' | 'available';
    notes?: string;
    resource_id?: string | null;
  }
) {
  const resourceObjId = tryParseObjectId(input.resource_id);
  const now = new Date();

  if (input.status === 'available') {
    await col('availability_slots').deleteMany({
      vendor_id: vendor._id,
      slot_date: input.slot_date,
      resource_id: resourceObjId,
      status: { $in: ['unavailable', 'personal_blocked'] },
    });
    return { slot_date: input.slot_date, status: 'available' };
  }

  const existing = await col('availability_slots').findOne({
    vendor_id: vendor._id,
    slot_date: input.slot_date,
    resource_id: resourceObjId,
    status: { $in: ['confirmed', 'tentative_reservation'] },
  });
  if (existing) {
    throw AppError.conflict('Cannot block a date that already has an active booking reservation');
  }

  const startAt = new Date(`${input.slot_date}T00:00:00.000Z`);
  const endAt = new Date(`${input.slot_date}T23:59:59.000Z`);
  const slotDoc = {
    _id: new ObjectId(),
    vendor_id: vendor._id,
    resource_id: resourceObjId,
    slot_date: input.slot_date,
    start_at: startAt,
    end_at: endAt,
    status: input.status,
    notes: input.notes,
    expires_at: null,
    created_at: now,
    updated_at: now,
  };

  try {
    await col('availability_slots').insertOne(slotDoc);
    return slotDoc;
  } catch (err: any) {
    if (err?.code === 11000) {
      throw AppError.conflict('Slot already blocked or booked for this date');
    }
    throw err;
  }
}
