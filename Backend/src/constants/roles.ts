export const USER_STATUSES = ['active', 'inactive', 'suspended', 'deleted'] as const;
export type UserStatus = (typeof USER_STATUSES)[number];

export const CUSTOMER_TYPES = ['individual', 'business'] as const;
export type CustomerType = (typeof CUSTOMER_TYPES)[number];

export const VENDOR_TYPES = ['individual', 'company'] as const;
export type VendorType = (typeof VENDOR_TYPES)[number];

export const ORGANIZATION_TYPES = ['customer_business', 'individual_vendor', 'vendor_company'] as const;
export type OrganizationType = (typeof ORGANIZATION_TYPES)[number];

export const VERIFICATION_STATUSES = [
  'draft',
  'submitted',
  'under_review',
  'more_info_required',
  'approved',
  'rejected',
  'suspended',
] as const;
export type VerificationStatus = (typeof VERIFICATION_STATUSES)[number];

export const PRICING_MODELS = [
  'fixed_price',
  'starting_price',
  'per_hour',
  'per_day',
  'per_person',
  'per_plate',
  'per_event',
  'custom_quotation',
] as const;
export type PricingModel = (typeof PRICING_MODELS)[number];

export const BOOKING_STATUSES = [
  'draft',
  'requested',
  'awaiting_vendor',
  'accepted',
  'awaiting_payment',
  'confirmed',
  'in_progress',
  'completed',
  'cancelled',
  'rejected',
  'disputed',
  'refunded',
] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export const AVAILABILITY_STATES = [
  'available',
  'unavailable',
  'confirmed',
  'tentative_reservation',
  'personal_blocked',
] as const;
export type AvailabilityState = (typeof AVAILABILITY_STATES)[number];

export const QUOTATION_STATUSES = [
  'submitted',
  'shortlisted',
  'revised',
  'accepted',
  'rejected',
  'expired',
  'converted',
] as const;
export type QuotationStatus = (typeof QUOTATION_STATUSES)[number];

export const LEAD_STATUSES = ['open', 'quoted', 'accepted', 'closed', 'cancelled'] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

export const PAYMENT_STATUSES = ['created', 'pending', 'verified', 'failed', 'refunded', 'partially_refunded'] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const PAYMENT_TYPES = ['advance', 'balance', 'full', 'subscription', 'featured_listing', 'lead_pack'] as const;
export type PaymentType = (typeof PAYMENT_TYPES)[number];

export const MODERATION_STATUSES = ['pending', 'approved', 'rejected', 'flagged'] as const;
export type ModerationStatus = (typeof MODERATION_STATUSES)[number];

export const PLATFORM_ROLES = {
  SUPER_ADMIN: 'super_admin',
  PLATFORM_OPS: 'platform_ops',
  CUSTOMER: 'customer',
} as const;

export const ORG_ROLES = {
  CUSTOMER_OWNER: 'customer_owner',
  CUSTOMER_MEMBER: 'customer_member',
  INDIVIDUAL_VENDOR: 'individual_vendor',
  COMPANY_OWNER: 'company_owner',
  VENDOR_MANAGER: 'vendor_manager',
  VENDOR_STAFF: 'vendor_staff',
} as const;

export const PERMISSIONS = {
  EVENT_READ: 'event:read',
  EVENT_WRITE: 'event:write',
  BOOKING_CREATE: 'booking:create',
  BOOKING_READ: 'booking:read',
  BOOKING_MANAGE: 'booking:manage',
  VENDOR_PROFILE_WRITE: 'vendor:profile:write',
  VENDOR_SERVICES_WRITE: 'vendor:services:write',
  VENDOR_PORTFOLIO_WRITE: 'vendor:portfolio:write',
  VENDOR_CALENDAR_WRITE: 'vendor:calendar:write',
  VENDOR_TEAM_MANAGE: 'vendor:team:manage',
  VENDOR_STAFF_ASSIGN: 'vendor:staff:assign',
  VENDOR_FINANCE_READ: 'vendor:finance:read',
  VENDOR_CUSTOMERS_MANAGE: 'vendor:customers:manage',
  QUOTATION_SUBMIT: 'quotation:submit',
  QUOTATION_DECIDE: 'quotation:decide',
  ADMIN_ALL: 'admin:*',
  ADMIN_VERIFY_VENDOR: 'admin:vendor:verify',
  ADMIN_MANAGE_CATEGORIES: 'admin:categories:manage',
  ADMIN_MANAGE_LOCATIONS: 'admin:locations:manage',
  ADMIN_MODERATE: 'admin:moderate',
  ADMIN_FINANCE: 'admin:finance',
  ADMIN_SETTINGS: 'admin:settings',
  ADMIN_AUDIT_READ: 'admin:audit:read',
} as const;

export const BOOKING_TRANSITIONS: Record<BookingStatus, BookingStatus[]> = {
  draft: ['requested', 'awaiting_vendor', 'cancelled'],
  requested: ['awaiting_vendor', 'accepted', 'awaiting_payment', 'rejected', 'cancelled'],
  awaiting_vendor: ['accepted', 'awaiting_payment', 'rejected', 'cancelled'],
  accepted: ['awaiting_payment', 'confirmed', 'cancelled'],
  awaiting_payment: ['confirmed', 'cancelled'],
  confirmed: ['in_progress', 'completed', 'cancelled', 'disputed'],
  in_progress: ['completed', 'disputed', 'cancelled'],
  completed: ['disputed', 'refunded'],
  cancelled: ['refunded'],
  rejected: [],
  disputed: ['completed', 'cancelled', 'refunded'],
  refunded: [],
};
