import { z } from 'zod';
import { PRICING_MODELS, VENDOR_TYPES } from '../../constants/roles.js';

export const createVendorProfileSchema = z.object({
  display_name: z.string().trim().min(2).max(150),
  vendor_type: z.enum(VENDOR_TYPES).default('company'),
  description: z.string().trim().min(10).max(2000),
  experience_years: z.number().int().min(0).max(80).default(1),
  primary_city_id: z.string().trim().optional(),
  primary_city_name: z.string().trim().min(2).max(100).default('Indore'),
  logo: z.string().trim().optional(),
  cover_image: z.string().trim().optional(),
  category_ids: z.array(z.string().trim().min(12)).min(1).optional(),
  direct_booking_enabled: z.boolean().default(true),
  service_area: z
    .object({
      city_name: z.string().trim().default('Indore'),
      locality: z.string().trim().min(2),
      state: z.string().trim().default('Madhya Pradesh'),
      service_radius_km: z.number().int().min(1).max(1000).default(50),
      travel_charges_paise: z.number().int().min(0).default(0),
      lng: z.number().default(75.8577),
      lat: z.number().default(22.7196),
    })
    .optional(),
});

export const updateVendorProfileSchema = createVendorProfileSchema.partial();

export const submitVerificationSchema = z.object({
  documents: z
    .array(
      z.object({
        document_type: z.enum([
          'identity_proof',
          'business_address_proof',
          'business_registration',
          'gst_certificate',
          'portfolio_evidence',
          'bank_payout_proof',
        ]),
        title: z.string().trim().min(2).max(150),
        file_reference: z.string().trim().min(3),
        media_asset_id: z.string().trim().nullable().optional(),
      })
    )
    .min(1),
  bank_details: z.object({
    account_holder_name: z.string().trim().min(2),
    account_number_last4: z.string().trim().min(4).max(4),
    ifsc_code: z.string().trim().min(4).max(15),
    bank_name: z.string().trim().min(2),
  }),
  gst_number: z.string().trim().max(30).nullable().optional(),
});

export const addServiceAreaSchema = z.object({
  city_id: z.string().trim().optional(),
  city_name: z.string().trim().min(2),
  locality: z.string().trim().min(2),
  state: z.string().trim().default('Madhya Pradesh'),
  service_radius_km: z.number().int().min(1).max(2000).default(50),
  travel_charges_paise: z.number().int().min(0).default(0),
  lng: z.number().default(75.8577),
  lat: z.number().default(22.7196),
});

export const createServiceSchema = z.object({
  category_id: z.string().trim().min(12),
  subcategory_id: z.string().trim().min(12).nullable().optional(),
  title: z.string().trim().min(3).max(150),
  description: z.string().trim().min(10).max(2000),
  pricing_model: z.enum(PRICING_MODELS),
  base_price_paise: z.number().int().min(0),
  tax_rate_bps: z.number().int().min(0).max(5000).default(1800),
  pricing_disclosures: z.string().trim().max(500).optional(),
  status: z.enum(['active', 'inactive', 'archived']).default('active'),
});

export const updateServiceSchema = createServiceSchema.partial();

export const createPackageSchema = z.object({
  package_name: z.string().trim().min(3).max(150),
  description: z.string().trim().min(5).max(1500),
  price_paise: z.number().int().min(0),
  pricing_unit: z.enum(PRICING_MODELS).default('fixed_price'),
  duration: z.string().trim().min(2).max(100),
  professionals_count: z.number().int().min(1).max(500).default(2),
  inclusions: z.array(z.string().trim()).min(1),
  exclusions: z.array(z.string().trim()).default([]),
  deliverables: z.array(z.string().trim()).default([]),
  additional_charges: z.string().trim().max(500).optional(),
  terms: z.string().trim().min(3).max(2000),
  tax_rate_bps: z.number().int().min(0).max(5000).default(1800),
  status: z.enum(['active', 'inactive', 'archived']).default('active'),
});

export const updatePackageSchema = createPackageSchema.partial();

export const createPortfolioSchema = z.object({
  title: z.string().trim().min(3).max(150),
  description: z.string().trim().min(5).max(1500),
  event_category: z.string().trim().min(2).max(100),
  event_date: z.string().datetime().optional(),
  event_location: z.string().trim().max(150).optional(),
  media_assets: z
    .array(
      z.object({
        media_type: z.enum(['image', 'video']),
        url: z.string().trim().min(3),
        media_asset_id: z.string().trim().nullable().optional(),
        caption: z.string().trim().max(200).optional(),
      })
    )
    .min(1),
});

export const vendorSearchQuerySchema = z.object({
  q: z.string().trim().optional(),
  category: z.string().trim().optional(),
  subcategory: z.string().trim().optional(),
  city: z.string().trim().optional(),
  locality: z.string().trim().optional(),
  date: z.string().trim().optional(),
  pricing_model: z.enum(PRICING_MODELS).optional(),
  min_price_paise: z.coerce.number().int().min(0).optional(),
  max_price_paise: z.coerce.number().int().min(0).optional(),
  min_rating: z.coerce.number().min(0).max(5).optional(),
  verified_only: z.string().optional(),
  featured: z.string().optional(),
  sort: z.enum(['relevance', 'rating', 'price_asc', 'price_desc', 'newest', 'featured']).optional(),
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
});
