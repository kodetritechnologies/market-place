import { z } from 'zod';
import { MODERATION_STATUSES, VERIFICATION_STATUSES } from '../../constants/roles.js';

export const adminPaginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
  q: z.string().trim().optional(),
  status: z.string().trim().optional(),
});

export const adminVendorQuerySchema = adminPaginationQuerySchema.extend({
  verification_status: z.enum(VERIFICATION_STATUSES).optional(),
});

export const adminVerificationDecisionSchema = z.object({
  notes: z.string().trim().min(2).max(1000).optional(),
});

export const adminVendorToggleFeaturedSchema = z.object({
  is_featured: z.boolean(),
  featured_days: z.number().int().min(1).max(365).optional(),
});

export const adminCreateCategorySchema = z.object({
  name: z.string().trim().min(2).max(100),
  slug: z.string().trim().min(2).max(120).optional(),
  parent_id: z.string().trim().nullable().optional(),
  description: z.string().trim().max(500).default(''),
  icon: z.string().trim().max(60).default('sparkles'),
  default_commission_bps: z.number().int().min(0).max(5000).default(1000),
  sort_order: z.number().int().min(0).max(1000).default(10),
  status: z.enum(['active', 'inactive']).default('active'),
});

export const adminUpdateCategorySchema = adminCreateCategorySchema.partial();

export const adminCreateLocationSchema = z.object({
  name: z.string().trim().min(2).max(100),
  slug: z.string().trim().min(2).max(120).optional(),
  city: z.string().trim().min(2).max(100),
  state: z.string().trim().min(2).max(100),
  country: z.string().trim().default('India'),
  type: z.enum(['city', 'locality']).default('locality'),
  parent_city_id: z.string().trim().nullable().optional(),
  lng: z.number().optional(),
  lat: z.number().optional(),
  is_active_launch: z.boolean().default(false),
  status: z.enum(['active', 'inactive']).default('active'),
  sort_order: z.number().int().min(0).max(1000).default(10),
});

export const adminUpdateLocationSchema = adminCreateLocationSchema.partial();

export const adminModerateItemSchema = z.object({
  moderation_status: z.enum(MODERATION_STATUSES),
  notes: z.string().trim().max(500).optional(),
});

export const adminProcessPayoutSchema = z.object({
  vendor_id: z.string().trim().min(12),
  booking_ids: z.array(z.string().trim().min(12)).min(1),
  notes: z.string().trim().max(500).optional(),
});

export const adminUpdateDisputeSchema = z.object({
  status: z.enum(['open', 'investigating', 'resolved', 'closed']),
  resolution: z.string().trim().max(1000).optional(),
});

export const adminUpdateTicketSchema = z.object({
  status: z.enum(['open', 'in_progress', 'resolved', 'closed']),
  resolution_notes: z.string().trim().max(1000).optional(),
});

export const adminCmsUpsertSchema = z.object({
  slug: z.string().trim().min(2).max(120),
  title: z.string().trim().min(3).max(200),
  category: z.enum(['guide', 'about', 'faq', 'policy', 'editorial']),
  summary: z.string().trim().min(5).max(500),
  body: z.string().trim().min(10).max(20000),
  status: z.enum(['published', 'draft']).default('published'),
  is_editorial: z.boolean().default(false),
});

export const adminBroadcastSchema = z.object({
  title: z.string().trim().min(3).max(150),
  message: z.string().trim().min(5).max(1000),
  target_role: z.enum(['all', 'customer', 'vendor']).default('all'),
});

export const adminSettingsUpdateSchema = z.object({
  key: z.string().trim().min(2).max(100),
  value: z.unknown(),
  description: z.string().trim().max(500).optional(),
});

export const navLinkItemSchema = z.object({
  id: z.string().trim().min(1).max(80),
  label: z.string().trim().min(1).max(80),
  href: z.string().trim().min(1).max(500),
  open_in_new_tab: z.boolean().optional().default(false),
  is_active: z.boolean().optional().default(true),
});

export const navigationGroupSchema = z.object({
  id: z.string().trim().min(1).max(80),
  name: z.string().trim().min(1).max(80),
  slug: z.string().trim().min(1).max(80),
  is_active: z.boolean().optional().default(true),
  created_at: z.string().trim().optional(),
  items: z.array(navLinkItemSchema).default([]),
});

export const adminNavigationUpdateSchema = z.object({
  navigations: z.array(navigationGroupSchema).max(50),
});

export const adminSubscriptionPlanSchema = z.object({
  code: z.string().trim().min(2).max(60),
  name: z.string().trim().min(2).max(100),
  description: z.string().trim().max(500),
  price_paise: z.number().int().min(0),
  billing_period: z.enum(['monthly', 'annual']),
  feature_limits: z.object({
    max_portfolio_items: z.number().int().min(1),
    max_services: z.number().int().min(1),
    max_staff_accounts: z.number().int().min(0),
    monthly_lead_credits: z.number().int().min(0),
    advanced_analytics: z.boolean(),
    team_management: z.boolean(),
  }),
  features: z.array(z.string().trim()),
  status: z.enum(['active', 'inactive']).default('active'),
  sort_order: z.number().int().default(1),
});
