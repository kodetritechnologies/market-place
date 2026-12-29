import { col } from './collections.js';

export async function ensureIndexes(): Promise<void> {
  await Promise.all([
    col('users').createIndexes([
      { key: { email: 1 }, unique: true },
      { key: { mobile: 1 }, unique: true },
      { key: { status: 1, platform_role: 1 } },
    ]),
    col('organizations').createIndexes([
      { key: { slug: 1 }, unique: true },
      { key: { owner_user_id: 1 } },
    ]),
    col('organization_members').createIndexes([
      { key: { organization_id: 1, user_id: 1 }, unique: true },
      { key: { user_id: 1, status: 1 } },
    ]),
    col('roles').createIndexes([{ key: { organization_id: 1, name: 1 }, unique: true }]),
    col('sessions').createIndexes([
      { key: { refresh_token_hash: 1 }, unique: true },
      { key: { user_id: 1 } },
      { key: { expires_at: 1 }, expireAfterSeconds: 0 },
    ]),
    col('otp_verifications').createIndexes([
      { key: { target: 1, purpose: 1, created_at: -1 } },
      { key: { expires_at: 1 }, expireAfterSeconds: 0 },
    ]),
    col('locations').createIndexes([
      { key: { slug: 1 }, unique: true },
      { key: { type: 1, city: 1, status: 1 } },
      { key: { coordinates: '2dsphere' } },
    ]),
    col('categories').createIndexes([
      { key: { slug: 1 }, unique: true },
      { key: { parent_id: 1, sort_order: 1 } },
    ]),
    col('vendor_profiles').createIndexes([
      { key: { slug: 1 }, unique: true },
      { key: { organization_id: 1 }, unique: true },
      { key: { verification_status: 1, status: 1, primary_city_id: 1, starting_price_paise: 1 } },
      { key: { verification_status: 1, status: 1, is_featured: -1, average_rating: -1 } },
      { key: { display_name: 'text', description: 'text', primary_city_name: 'text' } },
    ]),
    col('vendor_verifications').createIndexes([
      { key: { vendor_id: 1 }, unique: true },
      { key: { verification_status: 1, submitted_at: -1 } },
    ]),
    col('vendor_categories').createIndexes([
      { key: { vendor_id: 1, category_id: 1 }, unique: true },
      { key: { category_id: 1, status: 1 } },
    ]),
    col('vendor_service_areas').createIndexes([
      { key: { vendor_id: 1, city_id: 1, locality: 1 } },
      { key: { city_id: 1, locality: 1 } },
      { key: { location: '2dsphere' } },
    ]),
    col('vendor_portfolio').createIndexes([{ key: { vendor_id: 1, moderation_status: 1, created_at: -1 } }]),
    col('vendor_services').createIndexes([
      { key: { vendor_id: 1, status: 1 } },
      { key: { category_id: 1, status: 1, base_price_paise: 1 } },
    ]),
    col('service_packages').createIndexes([
      { key: { service_id: 1, status: 1 } },
      { key: { vendor_id: 1, price_paise: 1 } },
    ]),
    col('customer_profiles').createIndexes([{ key: { user_id: 1 }, unique: true }]),
    col('customer_organizations').createIndexes([{ key: { organization_id: 1 }, unique: true }]),
    col('events').createIndexes([
      { key: { customer_user_id: 1, event_date: 1 } },
      { key: { customer_organization_id: 1, event_date: 1 } },
    ]),
    col('event_requirements').createIndexes([{ key: { event_id: 1 } }]),
    col('event_tasks').createIndexes([{ key: { event_id: 1, status: 1 } }]),
    col('event_documents').createIndexes([{ key: { event_id: 1 } }]),
    col('saved_vendors').createIndexes([{ key: { user_id: 1, vendor_id: 1 }, unique: true }]),
    col('bookings').createIndexes([
      { key: { booking_number: 1 }, unique: true },
      { key: { vendor_id: 1, event_date: 1, booking_status: 1 } },
      { key: { customer_user_id: 1, booking_status: 1, created_at: -1 } },
      { key: { event_id: 1 } },
      { key: { idempotency_key: 1 }, unique: true, partialFilterExpression: { idempotency_key: { $type: 'string' } } },
    ]),
    col('booking_status_history').createIndexes([{ key: { booking_id: 1, created_at: 1 } }]),
    col('availability_slots').createIndexes([
      { key: { vendor_id: 1, slot_date: 1, status: 1 } },
      {
        key: { vendor_id: 1, slot_date: 1, resource_id: 1 },
        unique: true,
        partialFilterExpression: {
          status: { $in: ['confirmed', 'tentative_reservation', 'unavailable', 'personal_blocked'] },
        },
      },
      { key: { expires_at: 1 }, expireAfterSeconds: 0 },
    ]),
    col('event_leads').createIndexes([
      { key: { event_id: 1 } },
      { key: { target_categories: 1, lead_status: 1, event_date: 1 } },
      { key: { customer_user_id: 1, created_at: -1 } },
    ]),
    col('quotations').createIndexes([
      { key: { quotation_number: 1 }, unique: true },
      { key: { lead_id: 1, vendor_id: 1 } },
      { key: { event_id: 1, quotation_status: 1 } },
    ]),
    col('quotation_revisions').createIndexes([{ key: { quotation_id: 1, revision_number: 1 }, unique: true }]),
    col('conversations').createIndexes([
      { key: { participant_ids: 1, last_message_at: -1 } },
      { key: { booking_id: 1 } },
      { key: { quotation_id: 1 } },
    ]),
    col('messages').createIndexes([{ key: { conversation_id: 1, created_at: 1 } }]),
    col('notifications').createIndexes([{ key: { user_id: 1, read_at: 1, created_at: -1 } }]),
    col('payments').createIndexes([
      { key: { gateway_order_id: 1 }, unique: true },
      { key: { idempotency_key: 1 }, unique: true },
      { key: { booking_id: 1, payment_status: 1 } },
      { key: { customer_user_id: 1, created_at: -1 } },
    ]),
    col('commissions').createIndexes([
      { key: { booking_id: 1 }, unique: true },
      { key: { vendor_id: 1, status: 1 } },
    ]),
    col('vendor_payouts').createIndexes([
      { key: { payout_reference: 1 }, unique: true },
      { key: { vendor_id: 1, payout_status: 1 } },
    ]),
    col('refunds').createIndexes([{ key: { payment_id: 1 } }, { key: { booking_id: 1 } }]),
    col('invoices').createIndexes([
      { key: { invoice_number: 1 }, unique: true },
      { key: { booking_id: 1 } },
    ]),
    col('vendor_customers').createIndexes([{ key: { vendor_id: 1, created_at: -1 } }]),
    col('vendor_resources').createIndexes([{ key: { vendor_id: 1, status: 1 } }]),
    col('vendor_staff_assignments').createIndexes([
      { key: { vendor_id: 1, booking_id: 1, staff_user_id: 1 }, unique: true },
      { key: { staff_user_id: 1, status: 1 } },
    ]),
    col('vendor_booking_tasks').createIndexes([
      { key: { vendor_id: 1, booking_id: 1 } },
      { key: { assigned_to: 1, status: 1 } },
    ]),
    col('subscriptions').createIndexes([{ key: { organization_id: 1, status: 1 } }]),
    col('subscription_plans').createIndexes([{ key: { code: 1 }, unique: true }]),
    col('reviews').createIndexes([
      { key: { booking_id: 1 }, unique: true },
      { key: { vendor_id: 1, moderation_status: 1, created_at: -1 } },
    ]),
    col('disputes').createIndexes([{ key: { booking_id: 1 } }, { key: { status: 1, created_at: -1 } }]),
    col('support_tickets').createIndexes([
      { key: { ticket_number: 1 }, unique: true },
      { key: { status: 1, created_at: -1 } },
    ]),
    col('audit_logs').createIndexes([
      { key: { entity_type: 1, entity_id: 1, timestamp: -1 } },
      { key: { actor_id: 1, timestamp: -1 } },
    ]),
    col('platform_settings').createIndexes([{ key: { key: 1 }, unique: true }]),
    col('cms_contents').createIndexes([
      { key: { slug: 1 }, unique: true },
      { key: { category: 1, status: 1 } },
    ]),
    col('media_assets').createIndexes([
      { key: { storage_key: 1 }, unique: true },
      { key: { owner_user_id: 1 } },
    ]),
  ]);
}
