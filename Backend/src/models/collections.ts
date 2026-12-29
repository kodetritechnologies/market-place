import { Collection } from 'mongodb';
import { getDb } from '../config/database.js';
import type * as T from './types.js';

export interface CollectionMap {
  users: T.UserDoc;
  organizations: T.OrganizationDoc;
  organization_members: T.OrganizationMemberDoc;
  roles: T.RoleDoc;
  sessions: T.SessionDoc;
  otp_verifications: T.OtpVerificationDoc;
  locations: T.LocationDoc;
  vendor_profiles: T.VendorProfileDoc;
  vendor_verifications: T.VendorVerificationDoc;
  categories: T.CategoryDoc;
  vendor_categories: T.VendorCategoryDoc;
  vendor_service_areas: T.VendorServiceAreaDoc;
  vendor_portfolio: T.VendorPortfolioDoc;
  vendor_services: T.VendorServiceDoc;
  service_packages: T.ServicePackageDoc;
  customer_profiles: T.CustomerProfileDoc;
  customer_organizations: T.CustomerOrganizationDoc;
  events: T.EventDoc;
  event_requirements: T.EventRequirementDoc;
  event_tasks: T.EventTaskDoc;
  event_documents: T.EventDocumentDoc;
  saved_vendors: T.SavedVendorDoc;
  bookings: T.BookingDoc;
  booking_status_history: T.BookingStatusHistoryDoc;
  availability_slots: T.AvailabilitySlotDoc;
  event_leads: T.EventLeadDoc;
  quotations: T.QuotationDoc;
  quotation_revisions: T.QuotationRevisionDoc;
  conversations: T.ConversationDoc;
  messages: T.MessageDoc;
  notifications: T.NotificationDoc;
  payments: T.PaymentDoc;
  commissions: T.CommissionDoc;
  vendor_payouts: T.VendorPayoutDoc;
  refunds: T.RefundDoc;
  invoices: T.InvoiceDoc;
  vendor_customers: T.VendorCustomerDoc;
  vendor_resources: T.VendorResourceDoc;
  vendor_staff_assignments: T.VendorStaffAssignmentDoc;
  vendor_booking_tasks: T.VendorBookingTaskDoc;
  subscriptions: T.SubscriptionDoc;
  subscription_plans: T.SubscriptionPlanDoc;
  reviews: T.ReviewDoc;
  disputes: T.DisputeDoc;
  support_tickets: T.SupportTicketDoc;
  audit_logs: T.AuditLogDoc;
  platform_settings: T.PlatformSettingDoc;
  cms_contents: T.CmsContentDoc;
  media_assets: T.MediaAssetDoc;
}

export function col<K extends keyof CollectionMap>(name: K): Collection<CollectionMap[K]> {
  return getDb().collection<CollectionMap[K]>(name);
}
