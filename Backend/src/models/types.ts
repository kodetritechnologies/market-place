import { ObjectId } from 'mongodb';
import type {
  AvailabilityState,
  BookingStatus,
  CustomerType,
  LeadStatus,
  ModerationStatus,
  OrganizationType,
  PaymentStatus,
  PaymentType,
  PricingModel,
  QuotationStatus,
  UserStatus,
  VendorType,
  VerificationStatus,
} from '../constants/roles.js';

export interface UserDoc {
  _id: ObjectId;
  full_name: string;
  email: string;
  mobile: string;
  password_hash: string;
  email_verified: boolean;
  mobile_verified: boolean;
  platform_role: string;
  status: UserStatus;
  last_login_at?: Date | null;
  privacy_consent?: { marketing_whatsapp: boolean; terms_accepted_at: Date };
  deleted_at?: Date | null;
  created_at: Date;
  updated_at: Date;
}

export interface OrganizationDoc {
  _id: ObjectId;
  name: string;
  slug: string;
  organization_type: OrganizationType;
  owner_user_id: ObjectId;
  logo?: string | null;
  address?: string | null;
  city_id?: ObjectId | null;
  business_details?: { gstin?: string; registration_number?: string; pan?: string; website?: string; business_email?: string; business_mobile?: string };
  status: 'active' | 'inactive' | 'suspended';
  created_at: Date;
  updated_at: Date;
}

export interface RoleDoc {
  _id: ObjectId;
  organization_id: ObjectId | null;
  name: string;
  display_name: string;
  permissions: string[];
  scope: 'platform' | 'organization';
  is_system: boolean;
  created_at: Date;
}

export interface OrganizationMemberDoc {
  _id: ObjectId;
  organization_id: ObjectId;
  user_id: ObjectId;
  role_id: ObjectId;
  role_name: string;
  status: 'invited' | 'active' | 'suspended' | 'removed';
  invited_by?: ObjectId | null;
  joined_at?: Date | null;
  created_at: Date;
  updated_at: Date;
}

export interface SessionDoc {
  _id: ObjectId;
  user_id: ObjectId;
  refresh_token_hash: string;
  active_organization_id?: ObjectId | null;
  device_details?: { user_agent?: string; device_name?: string };
  ip_address?: string;
  expires_at: Date;
  revoked_at?: Date | null;
  created_at: Date;
}

export interface OtpVerificationDoc {
  _id: ObjectId;
  target: string;
  channel: 'mobile' | 'email';
  purpose: 'register' | 'login' | 'verify_contact';
  code_hash: string;
  user_id?: ObjectId | null;
  attempts: number;
  expires_at: Date;
  verified_at?: Date | null;
  created_at: Date;
}

export interface LocationDoc {
  _id: ObjectId;
  name: string;
  slug: string;
  city: string;
  state: string;
  country: string;
  type: 'city' | 'locality';
  parent_city_id?: ObjectId | null;
  coordinates?: { type: 'Point'; coordinates: [number, number] };
  is_active_launch: boolean;
  status: 'active' | 'inactive';
  sort_order: number;
  created_at: Date;
}

export interface VendorProfileDoc {
  _id: ObjectId;
  organization_id: ObjectId;
  owner_user_id: ObjectId;
  vendor_type: VendorType;
  display_name: string;
  slug: string;
  description: string;
  logo?: string | null;
  cover_image?: string | null;
  experience_years: number;
  verification_status: VerificationStatus;
  average_rating: number;
  rating_count: number;
  starting_price_paise?: number | null;
  primary_city_id?: ObjectId | null;
  primary_city_name?: string;
  response_metrics: { response_count: number; avg_response_minutes: number | null; response_rate_pct: number | null };
  contact_options?: { business_phone?: string; business_email?: string; whatsapp_opt_in?: boolean };
  is_featured: boolean;
  featured_until?: Date | null;
  direct_booking_enabled: boolean;
  status: 'active' | 'inactive' | 'suspended';
  created_at: Date;
  updated_at: Date;
}

export interface VerificationAuditEntry {
  action: 'submitted' | 'under_review' | 'request_changes' | 'approved' | 'rejected' | 'suspended';
  actor_id: ObjectId;
  notes?: string;
  previous_status: VerificationStatus;
  new_status: VerificationStatus;
  timestamp: Date;
}

export interface VendorVerificationDoc {
  _id: ObjectId;
  vendor_id: ObjectId;
  submitted_documents: Array<{
    document_type: 'identity_proof' | 'business_address_proof' | 'business_registration' | 'gst_certificate' | 'portfolio_evidence' | 'bank_payout_proof';
    title: string;
    file_reference: string;
    media_asset_id?: ObjectId | null;
    uploaded_at: Date;
  }>;
  document_type: string;
  bank_details?: { account_holder_name: string; account_number_last4: string; ifsc_code: string; bank_name: string };
  gst_number?: string | null;
  verification_status: VerificationStatus;
  reviewer_id?: ObjectId | null;
  review_notes?: string | null;
  reviewed_at?: Date | null;
  submitted_at?: Date | null;
  audit_history: VerificationAuditEntry[];
  created_at: Date;
  updated_at: Date;
}

export interface CategoryDoc {
  _id: ObjectId;
  name: string;
  slug: string;
  parent_id: ObjectId | null;
  description: string;
  icon: string;
  default_commission_bps: number;
  status: 'active' | 'inactive';
  sort_order: number;
  created_at: Date;
  updated_at: Date;
}

export interface VendorCategoryDoc {
  _id: ObjectId;
  vendor_id: ObjectId;
  category_id: ObjectId;
  is_primary: boolean;
  status: 'active' | 'inactive';
  created_at: Date;
}

export interface VendorServiceAreaDoc {
  _id: ObjectId;
  vendor_id: ObjectId;
  city_id: ObjectId;
  city_name: string;
  locality: string;
  state: string;
  service_radius_km: number;
  travel_charges_paise: number;
  location: { type: 'Point'; coordinates: [number, number] };
  created_at: Date;
}

export interface VendorPortfolioDoc {
  _id: ObjectId;
  vendor_id: ObjectId;
  title: string;
  description: string;
  media_assets: Array<{ media_type: 'image' | 'video'; url: string; media_asset_id?: ObjectId | null; caption?: string }>;
  event_category: string;
  event_date?: Date | null;
  event_location?: string | null;
  moderation_status: ModerationStatus;
  moderation_notes?: string | null;
  uploaded_by: ObjectId;
  is_vendor_supplied: true;
  created_at: Date;
  updated_at: Date;
}

export interface VendorServiceDoc {
  _id: ObjectId;
  vendor_id: ObjectId;
  category_id: ObjectId;
  subcategory_id?: ObjectId | null;
  title: string;
  description: string;
  pricing_model: PricingModel;
  base_price_paise: number;
  tax_rate_bps: number;
  pricing_disclosures?: string;
  status: 'active' | 'inactive' | 'archived';
  created_at: Date;
  updated_at: Date;
}

export interface ServicePackageDoc {
  _id: ObjectId;
  service_id: ObjectId;
  vendor_id: ObjectId;
  package_name: string;
  description: string;
  price_paise: number;
  pricing_unit: PricingModel;
  duration: string;
  professionals_count: number;
  inclusions: string[];
  exclusions: string[];
  deliverables: string[];
  additional_charges?: string;
  terms: string;
  tax_rate_bps: number;
  status: 'active' | 'inactive' | 'archived';
  created_at: Date;
  updated_at: Date;
}

export interface CustomerProfileDoc {
  _id: ObjectId;
  user_id: ObjectId;
  customer_type: CustomerType;
  default_city_id?: ObjectId | null;
  preferences?: { preferred_categories?: string[]; budget_tier?: string };
  created_at: Date;
  updated_at: Date;
}

export interface CustomerOrganizationDoc {
  _id: ObjectId;
  organization_id: ObjectId;
  created_by: ObjectId;
  billing_details?: { billing_name?: string; billing_address?: string; gstin?: string; billing_email?: string };
  status: 'active' | 'inactive';
  created_at: Date;
  updated_at: Date;
}

export interface EventDoc {
  _id: ObjectId;
  customer_user_id: ObjectId;
  customer_organization_id?: ObjectId | null;
  event_name: string;
  event_type: string;
  event_date: Date;
  start_time: string;
  end_time: string;
  venue: string;
  city_id?: ObjectId | null;
  city_name: string;
  locality?: string;
  guest_count: number;
  budget_paise: number;
  description: string;
  requirements_summary?: string;
  visibility: 'private' | 'organization';
  timeline_items: Array<{ id: string; time: string; title: string; owner?: string; notes?: string }>;
  status: 'planning' | 'active' | 'completed' | 'cancelled';
  created_at: Date;
  updated_at: Date;
}

export interface EventRequirementDoc {
  _id: ObjectId;
  event_id: ObjectId;
  category_id: ObjectId;
  category_name?: string;
  service_description: string;
  expected_budget_paise: number;
  required_date: Date;
  requirements: string;
  status: 'open' | 'quoted' | 'booked' | 'closed';
  created_at: Date;
}

export interface EventTaskDoc {
  _id: ObjectId;
  event_id: ObjectId;
  title: string;
  description?: string;
  assigned_to?: string | null;
  due_date?: Date | null;
  status: 'pending' | 'in_progress' | 'done';
  created_at: Date;
  updated_at: Date;
}

export interface EventDocumentDoc {
  _id: ObjectId;
  event_id: ObjectId;
  title: string;
  file_reference: string;
  uploaded_by: ObjectId;
  document_type: string;
  created_at: Date;
}

export interface SavedVendorDoc {
  _id: ObjectId;
  user_id: ObjectId;
  vendor_id: ObjectId;
  created_at: Date;
}

export interface BookingDoc {
  _id: ObjectId;
  booking_number: string;
  event_id: ObjectId;
  customer_user_id: ObjectId;
  customer_organization_id?: ObjectId | null;
  vendor_id: ObjectId;
  vendor_organization_id: ObjectId;
  service_id: ObjectId;
  package_id?: ObjectId | null;
  quotation_id?: ObjectId | null;
  booking_source: 'direct' | 'quotation';
  event_date: Date;
  start_time: string;
  end_time: string;
  guest_count: number;
  venue: string;
  event_details: string;
  price_snapshot: {
    base_price_paise: number;
    tax_rate_bps: number;
    tax_paise: number;
    discount_paise: number;
    total_paise: number;
    advance_required_paise: number;
    pricing_model: PricingModel;
    package_name: string;
    service_title: string;
    line_items?: Array<{ label: string; quantity: number; unit_price_paise: number; total_paise: number }>;
  };
  terms_snapshot: {
    inclusions: string[];
    exclusions: string[];
    deliverables: string[];
    terms: string;
    cancellation_policy: string;
  };
  payment_summary: {
    currency: 'INR';
    total_paise: number;
    paid_paise: number;
    refunded_paise: number;
    balance_paise: number;
    commission_rate_bps: number;
    commission_paise: number;
    vendor_net_payable_paise: number;
  };
  booking_status: BookingStatus;
  accepted_at?: Date | null;
  confirmed_at?: Date | null;
  completed_at?: Date | null;
  cancelled_at?: Date | null;
  cancellation_reason?: string | null;
  booking_checklist: Array<{ id: string; label: string; done: boolean }>;
  internal_notes?: string;
  deliverables_status?: Array<{ label: string; delivered: boolean }>;
  idempotency_key?: string | null;
  created_at: Date;
  updated_at: Date;
}

export interface BookingStatusHistoryDoc {
  _id: ObjectId;
  booking_id: ObjectId;
  previous_status: BookingStatus | null;
  new_status: BookingStatus;
  changed_by: ObjectId;
  reason?: string;
  created_at: Date;
}

export interface AvailabilitySlotDoc {
  _id: ObjectId;
  vendor_id: ObjectId;
  service_id?: ObjectId | null;
  resource_id?: ObjectId | null;
  slot_date: string;
  start_at: Date;
  end_at: Date;
  status: AvailabilityState;
  reservation_id?: string | null;
  booking_id?: ObjectId | null;
  notes?: string;
  expires_at?: Date | null;
  created_at: Date;
  updated_at: Date;
}

export interface EventLeadDoc {
  _id: ObjectId;
  event_id: ObjectId;
  customer_user_id: ObjectId;
  title: string;
  event_type: string;
  city_id?: ObjectId | null;
  city_name: string;
  event_date: Date;
  guest_count: number;
  budget_paise: number;
  requirements: string;
  target_categories: ObjectId[];
  lead_status: LeadStatus;
  visibility_settings: {
    share_contact_after_consent: boolean;
    share_exact_venue: boolean;
    consented_vendor_ids: ObjectId[];
    consent_granted_at?: Date | null;
  };
  created_at: Date;
  updated_at: Date;
}

export interface QuotationLineItem {
  label: string;
  description?: string;
  quantity: number;
  unit_price_paise: number;
  total_paise: number;
}

export interface QuotationDoc {
  _id: ObjectId;
  lead_id: ObjectId;
  event_id: ObjectId;
  vendor_id: ObjectId;
  service_id?: ObjectId | null;
  quotation_number: string;
  line_items: QuotationLineItem[];
  inclusions: string[];
  exclusions: string[];
  tax_rate_bps: number;
  subtotal_paise: number;
  tax_paise: number;
  discount_paise: number;
  total_paise: number;
  advance_required_paise: number;
  validity_date: Date;
  terms: string;
  notes?: string;
  quotation_status: QuotationStatus;
  revision_number: number;
  converted_booking_id?: ObjectId | null;
  created_at: Date;
  updated_at: Date;
}

export interface QuotationRevisionDoc {
  _id: ObjectId;
  quotation_id: ObjectId;
  revision_number: number;
  quotation_snapshot: Record<string, unknown>;
  created_by: ObjectId;
  created_at: Date;
}

export interface ConversationDoc {
  _id: ObjectId;
  participant_ids: ObjectId[];
  event_id?: ObjectId | null;
  booking_id?: ObjectId | null;
  quotation_id?: ObjectId | null;
  lead_id?: ObjectId | null;
  vendor_id?: ObjectId | null;
  customer_user_id?: ObjectId | null;
  conversation_type: 'general' | 'booking' | 'quotation' | 'lead';
  last_message_preview?: string;
  last_message_at?: Date | null;
  created_at: Date;
}

export interface MessageDoc {
  _id: ObjectId;
  conversation_id: ObjectId;
  sender_id: ObjectId;
  message_type: 'text' | 'attachment' | 'system';
  content: string;
  attachment_references: Array<{ name: string; url: string; mime_type?: string }>;
  read_by: ObjectId[];
  read_at?: Date | null;
  created_at: Date;
}

export interface NotificationDoc {
  _id: ObjectId;
  user_id: ObjectId;
  type: string;
  title: string;
  message: string;
  reference_type?: string;
  reference_id?: ObjectId | null;
  channel: 'in_app' | 'email' | 'push' | 'whatsapp';
  read_at?: Date | null;
  created_at: Date;
}

export interface PaymentDoc {
  _id: ObjectId;
  booking_id?: ObjectId | null;
  subscription_id?: ObjectId | null;
  customer_user_id: ObjectId;
  vendor_id?: ObjectId | null;
  amount_paise: number;
  currency: 'INR';
  gateway: 'sandbox' | 'razorpay';
  gateway_order_id: string;
  gateway_payment_id?: string | null;
  gateway_signature?: string | null;
  payment_status: PaymentStatus;
  payment_type: PaymentType;
  idempotency_key: string;
  receipt_number?: string | null;
  metadata?: Record<string, unknown>;
  verified_at?: Date | null;
  created_at: Date;
  updated_at: Date;
}

export interface CommissionDoc {
  _id: ObjectId;
  booking_id: ObjectId;
  vendor_id: ObjectId;
  gross_amount_paise: number;
  commission_rate_bps: number;
  commission_amount_paise: number;
  tax_amount_paise: number;
  net_payable_paise: number;
  status: 'accrued' | 'settled' | 'reversed';
  created_at: Date;
  updated_at: Date;
}

export interface VendorPayoutDoc {
  _id: ObjectId;
  vendor_id: ObjectId;
  booking_ids: ObjectId[];
  amount_paise: number;
  payout_reference: string;
  payout_status: 'pending' | 'processing' | 'processed' | 'failed';
  notes?: string;
  processed_at?: Date | null;
  created_at: Date;
  updated_at: Date;
}

export interface RefundDoc {
  _id: ObjectId;
  payment_id: ObjectId;
  booking_id: ObjectId;
  refund_amount_paise: number;
  reason: string;
  refund_status: 'requested' | 'processing' | 'processed' | 'rejected';
  gateway_refund_id?: string | null;
  initiated_by: ObjectId;
  processed_at?: Date | null;
  created_at: Date;
}

export interface InvoiceDoc {
  _id: ObjectId;
  booking_id: ObjectId;
  payment_id: ObjectId;
  invoice_number: string;
  issuer: { name: string; gstin?: string; address?: string };
  recipient: { name: string; email?: string; address?: string };
  line_items: Array<{ label: string; amount_paise: number }>;
  tax_details: { taxable_paise: number; gst_paise: number };
  total_amount_paise: number;
  issued_at: Date;
}

export interface VendorCustomerDoc {
  _id: ObjectId;
  vendor_id: ObjectId;
  customer_user_id?: ObjectId | null;
  name: string;
  contact_details: { email?: string; phone?: string; city?: string };
  notes: string;
  follow_up_date?: Date | null;
  tags: string[];
  created_at: Date;
  updated_at: Date;
}

export interface VendorResourceDoc {
  _id: ObjectId;
  vendor_id: ObjectId;
  resource_name: string;
  resource_type: 'team' | 'equipment' | 'venue_hall' | 'vehicle';
  capacity: number;
  status: 'active' | 'inactive';
  created_at: Date;
}

export interface VendorStaffAssignmentDoc {
  _id: ObjectId;
  vendor_id: ObjectId;
  booking_id: ObjectId;
  staff_user_id: ObjectId;
  assignment_role: string;
  notes?: string;
  status: 'assigned' | 'accepted' | 'completed' | 'removed';
  assigned_by: ObjectId;
  created_at: Date;
  updated_at: Date;
}

export interface VendorBookingTaskDoc {
  _id: ObjectId;
  vendor_id: ObjectId;
  booking_id: ObjectId;
  title: string;
  description?: string;
  assigned_to?: ObjectId | null;
  due_at?: Date | null;
  status: 'pending' | 'in_progress' | 'completed';
  created_at: Date;
  updated_at: Date;
}

export interface SubscriptionPlanDoc {
  _id: ObjectId;
  code: string;
  name: string;
  description: string;
  price_paise: number;
  billing_period: 'monthly' | 'annual';
  feature_limits: {
    max_portfolio_items: number;
    max_services: number;
    max_staff_accounts: number;
    monthly_lead_credits: number;
    advanced_analytics: boolean;
    team_management: boolean;
  };
  features: string[];
  status: 'active' | 'inactive';
  sort_order: number;
  created_at: Date;
}

export interface SubscriptionDoc {
  _id: ObjectId;
  organization_id: ObjectId;
  vendor_id: ObjectId;
  plan_id: ObjectId;
  billing_period: 'monthly' | 'annual';
  price_paise: number;
  start_date: Date;
  renewal_date: Date;
  status: 'active' | 'cancelled' | 'expired' | 'past_due';
  created_at: Date;
  updated_at: Date;
}

export interface ReviewDoc {
  _id: ObjectId;
  booking_id: ObjectId;
  customer_user_id: ObjectId;
  vendor_id: ObjectId;
  rating: number;
  category_ratings: { service_quality: number; professionalism: number; communication: number; timeliness: number };
  comment: string;
  images: string[];
  moderation_status: ModerationStatus;
  vendor_response?: string | null;
  vendor_responded_at?: Date | null;
  reported_reason?: string | null;
  moderated_by?: ObjectId | null;
  created_at: Date;
  updated_at: Date;
}

export interface DisputeDoc {
  _id: ObjectId;
  booking_id: ObjectId;
  raised_by: ObjectId;
  against_user_id: ObjectId;
  vendor_id: ObjectId;
  category: string;
  reason: string;
  evidence: string[];
  resolution?: string | null;
  assigned_admin?: ObjectId | null;
  status: 'open' | 'investigating' | 'resolved' | 'closed';
  created_at: Date;
  updated_at: Date;
}

export interface SupportTicketDoc {
  _id: ObjectId;
  ticket_number: string;
  user_id?: ObjectId | null;
  name: string;
  email: string;
  subject: string;
  category: string;
  description: string;
  assigned_admin?: ObjectId | null;
  resolution_notes?: string | null;
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  created_at: Date;
  updated_at: Date;
}

export interface AuditLogDoc {
  _id: ObjectId;
  actor_id?: ObjectId | null;
  actor_role?: string;
  action: string;
  entity_type: string;
  entity_id: string;
  previous_values?: Record<string, unknown> | null;
  new_values?: Record<string, unknown> | null;
  ip_address?: string;
  timestamp: Date;
}

export interface PlatformSettingDoc {
  _id: ObjectId;
  key: string;
  value: unknown;
  description?: string;
  updated_by?: ObjectId | null;
  updated_at: Date;
}

export interface CmsContentDoc {
  _id: ObjectId;
  slug: string;
  title: string;
  category: 'guide' | 'about' | 'faq' | 'policy' | 'editorial';
  summary: string;
  body: string;
  status: 'published' | 'draft';
  is_editorial: boolean;
  updated_by?: ObjectId | null;
  published_at?: Date | null;
  created_at: Date;
  updated_at: Date;
}

export interface MediaAssetDoc {
  _id: ObjectId;
  owner_user_id: ObjectId;
  vendor_id?: ObjectId | null;
  visibility: 'public' | 'private';
  purpose: 'portfolio' | 'verification_doc' | 'logo' | 'cover' | 'event_doc' | 'attachment' | 'review';
  original_name: string;
  mime_type: string;
  size_bytes: number;
  storage_key: string;
  created_at: Date;
}
