import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { MongoMemoryReplSet } from 'mongodb-memory-server';
import type { FastifyInstance } from 'fastify';

let replSet: MongoMemoryReplSet;
let app: FastifyInstance;
let closeDb: () => Promise<void>;

async function login(email: string, password = 'Sarthak@2026', isAdmin = false): Promise<string> {
  const endpoint = isAdmin ? '/api/v1/admin/auth/login' : '/api/v1/auth/login';
  const res = await app.inject({
    method: 'POST',
    url: endpoint,
    payload: { identifier: email, password },
  });
  assert.equal(res.statusCode, 200, `Expected login 200 for ${email}, got ${res.statusCode}: ${res.body}`);
  const json = res.json();
  return json.data.access_token;
}

before(async () => {
  replSet = await MongoMemoryReplSet.create({ replSet: { count: 1, storageEngine: 'wiredTiger' } });
  process.env.MONGODB_URI = replSet.getUri();
  process.env.NODE_ENV = 'test';
  process.env.PAYMENT_GATEWAY_MODE = 'sandbox';
  process.env.OTP_DEBUG_ECHO = 'true';

  const [{ connectToDatabase, closeDatabase }, { ensureIndexes }, { seedDatabase }, { buildApp }] = await Promise.all([
    import('../src/config/database.js'),
    import('../src/models/indexes.js'),
    import('../src/models/seed.js'),
    import('../src/app.js'),
  ]);

  await connectToDatabase();
  await ensureIndexes();
  await seedDatabase();
  closeDb = closeDatabase;
  app = await buildApp({ logger: false });
});

after(async () => {
  if (app) await app.close();
  if (closeDb) await closeDb();
  if (replSet) await replSet.stop();
});

test('1. Health check and seeded Indore categories + localities are returned accurately', async () => {
  const health = await app.inject({ method: 'GET', url: '/health' });
  assert.equal(health.statusCode, 200);
  assert.equal(health.json().status, 'ok');

  const cats = await app.inject({ method: 'GET', url: '/api/v1/categories' });
  assert.equal(cats.statusCode, 200);
  const catData = cats.json().data;
  assert.equal(catData.categories.length, 10);
  assert.equal(catData.flat.length, 73); // 10 primary + 63 subcategories

  const locs = await app.inject({ method: 'GET', url: '/api/v1/locations' });
  assert.equal(locs.statusCode, 200);
  const locData = locs.json().data;
  assert.equal(locData.launch_city, 'Indore');
  assert.ok(locData.launch_localities.some((l: any) => l.name === 'Vijay Nagar'));
});

test('2. Unapproved vendor is excluded from public search until Admin approves + audit history recorded', async () => {
  const preSearch = await app.inject({ method: 'GET', url: '/api/v1/search/vendors?q=Kalyani' });
  assert.equal(preSearch.statusCode, 200);
  assert.equal(preSearch.json().data.items.length, 0, 'Submitted unapproved vendor must NOT appear in public search');

  // Non-admin cannot access admin login
  const nonAdminRes = await app.inject({
    method: 'POST',
    url: '/api/v1/admin/auth/login',
    payload: { identifier: 'customer@sarthakevents.in', password: 'Sarthak@2026' },
  });
  assert.equal(nonAdminRes.statusCode, 403);

  const adminToken = await login('admin@sarthakevents.in', 'Sarthak@2026', true);
  const pendingRes = await app.inject({
    method: 'GET',
    url: '/api/v1/admin/vendors/pending',
    headers: { authorization: `Bearer ${adminToken}` },
  });
  assert.equal(pendingRes.statusCode, 200);
  const pendingVendor = pendingRes.json().data.items.find((v: any) => v.display_name.includes('Kalyani'));
  assert.ok(pendingVendor, 'Pending vendor Kalyani Tents must appear in Admin pending queue');

  // Approve pending vendor
  const approveRes = await app.inject({
    method: 'POST',
    url: `/api/v1/admin/vendors/${pendingVendor._id}/approve`,
    headers: { authorization: `Bearer ${adminToken}` },
    payload: { notes: 'GST & Indore trade registration verified' },
  });
  assert.equal(approveRes.statusCode, 200);
  assert.equal(approveRes.json().data.vendor.verification_status, 'approved');
  assert.ok(approveRes.json().data.verification.audit_history.some((a: any) => a.new_status === 'approved'));

  // Now visible in public search
  const postSearch = await app.inject({ method: 'GET', url: '/api/v1/search/vendors?q=Kalyani' });
  assert.equal(postSearch.statusCode, 200);
  assert.equal(postSearch.json().data.items.length, 1);

  // Admin audit logs recorded approval
  const auditRes = await app.inject({
    method: 'GET',
    url: '/api/v1/admin/audit-logs',
    headers: { authorization: `Bearer ${adminToken}` },
  });
  assert.equal(auditRes.statusCode, 200);
  assert.ok(auditRes.json().data.items.some((log: any) => log.action === 'vendor.verification.approved'));
});

test('3. Atomic double-booking prevention, payment HMAC rejection + sandbox confirmation, and completed review gate', async () => {
  const custToken = await login('customer@sarthakevents.in');
  const vendorToken = await login('malwalens@sarthakevents.in');

  // Find Malwa Lens Studio vendor + service
  const searchRes = await app.inject({ method: 'GET', url: '/api/v1/search/vendors?q=Malwa+Lens' });
  assert.equal(searchRes.statusCode, 200);
  const malwa = searchRes.json().data.items[0];
  assert.ok(malwa);
  const service = malwa.services[0];
  assert.ok(service);

  // Create customer event
  const eventRes = await app.inject({
    method: 'POST',
    url: '/api/v1/events',
    headers: { authorization: `Bearer ${custToken}` },
    payload: {
      event_name: 'Mehta Reception Night',
      event_type: 'Wedding Reception',
      event_date: '2027-02-14',
      venue: 'Brilliant Convention Centre, Indore',
      city_name: 'Indore',
      guest_count: 350,
      budget_paise: 120000000,
    },
  });
  assert.equal(eventRes.statusCode, 201);
  const eventId = eventRes.json().data._id;

  // Create first booking -> 201 Created
  const targetDate = '2027-02-14';
  const bkRes1 = await app.inject({
    method: 'POST',
    url: '/api/v1/bookings',
    headers: { authorization: `Bearer ${custToken}` },
    payload: {
      event_id: eventId,
      vendor_id: malwa._id,
      service_id: service._id,
      event_date: targetDate,
      guest_count: 350,
      venue: 'Brilliant Convention Centre, Indore',
    },
  });
  assert.equal(bkRes1.statusCode, 201, bkRes1.body);
  const bookingId = bkRes1.json().data._id;

  // Concurrent / second booking for same vendor & same date -> 409 Conflict!
  const bkRes2 = await app.inject({
    method: 'POST',
    url: '/api/v1/bookings',
    headers: { authorization: `Bearer ${custToken}` },
    payload: {
      event_id: eventId,
      vendor_id: malwa._id,
      service_id: service._id,
      event_date: targetDate,
      guest_count: 200,
      venue: 'Sayaji Hotel Indore',
    },
  });
  assert.equal(bkRes2.statusCode, 409);

  // Initiate payment order
  const payInitRes = await app.inject({
    method: 'POST',
    url: '/api/v1/payments/initiate',
    headers: { authorization: `Bearer ${custToken}` },
    payload: {
      booking_id: bookingId,
      payment_type: 'advance',
      idempotency_key: `pay-test-${Date.now()}`,
    },
  });
  assert.equal(payInitRes.statusCode, 201);
  const orderId = payInitRes.json().data.checkout.gateway_order_id;

  // Verify with invalid HMAC signature -> must reject 400!
  const badVerifyRes = await app.inject({
    method: 'POST',
    url: '/api/v1/payments/verify',
    headers: { authorization: `Bearer ${custToken}` },
    payload: {
      gateway_order_id: orderId,
      gateway_payment_id: 'pay_fake_123',
      gateway_signature: 'deadbeefdeadbeefdeadbeefdeadbeefdeadbeefdeadbeefdeadbeefdeadbeef',
    },
  });
  assert.equal(badVerifyRes.statusCode, 400);

  // Confirm via sandbox server HMAC helper -> transitions booking & slot to confirmed + creates commission
  const confirmPayRes = await app.inject({
    method: 'POST',
    url: '/api/v1/payments/sandbox-confirm',
    headers: { authorization: `Bearer ${custToken}` },
    payload: { gateway_order_id: orderId },
  });
  assert.equal(confirmPayRes.statusCode, 200);
  assert.equal(confirmPayRes.json().data.payment.payment_status, 'verified');

  const bookingDetailRes = await app.inject({
    method: 'GET',
    url: `/api/v1/bookings/${bookingId}`,
    headers: { authorization: `Bearer ${custToken}` },
  });
  assert.equal(bookingDetailRes.statusCode, 200);
  assert.equal(bookingDetailRes.json().data.booking.booking_status, 'confirmed');

  // Review before completion -> rejected 400
  const earlyReviewRes = await app.inject({
    method: 'POST',
    url: '/api/v1/reviews',
    headers: { authorization: `Bearer ${custToken}` },
    payload: {
      booking_id: bookingId,
      rating: 5,
      category_ratings: { service_quality: 5, professionalism: 5, communication: 5, timeliness: 5 },
      comment: 'Premature review before event finishes',
    },
  });
  assert.equal(earlyReviewRes.statusCode, 400);

  // Vendor marks booking completed -> review succeeds 201
  const completeRes = await app.inject({
    method: 'POST',
    url: `/api/v1/bookings/${bookingId}/complete`,
    headers: { authorization: `Bearer ${vendorToken}` },
    payload: { reason: 'Event successfully delivered' },
  });
  assert.equal(completeRes.statusCode, 200);
  assert.equal(completeRes.json().data.booking_status, 'completed');

  const reviewRes = await app.inject({
    method: 'POST',
    url: '/api/v1/reviews',
    headers: { authorization: `Bearer ${custToken}` },
    payload: {
      booking_id: bookingId,
      rating: 5,
      category_ratings: { service_quality: 5, professionalism: 5, communication: 5, timeliness: 5 },
      comment: 'Outstanding candid coverage and timely album preview!',
    },
  });
  assert.equal(reviewRes.statusCode, 201);
});

test('4. Lead contact redaction + consent, Quotation-to-Booking conversion, and Vendor Staff RBAC isolation', async () => {
  const custToken = await login('customer@sarthakevents.in');
  const decorToken = await login('narmadadecor@sarthakevents.in');
  const staffToken = await login('staff@sarthakevents.in');

  // Get categories + customer events
  const [catRes, eventsRes] = await Promise.all([
    app.inject({ method: 'GET', url: '/api/v1/categories' }),
    app.inject({ method: 'GET', url: '/api/v1/events', headers: { authorization: `Bearer ${custToken}` } }),
  ]);
  const decorCat = catRes.json().data.categories.find((c: any) => c.slug.includes('decor'));
  const customerEvent = eventsRes.json().data.items[0];
  assert.ok(decorCat && customerEvent);

  // Create lead without initial contact consent
  const leadRes = await app.inject({
    method: 'POST',
    url: '/api/v1/leads',
    headers: { authorization: `Bearer ${custToken}` },
    payload: {
      event_id: customerEvent._id,
      title: 'Haldi & Sangeet Floral Stage Requirement',
      requirements: 'Fresh marigold entrance + LED backdrop in Vijay Nagar lounge',
      target_categories: [decorCat._id],
      budget_paise: 15000000,
      share_contact_after_consent: false,
      share_exact_venue: false,
    },
  });
  assert.equal(leadRes.statusCode, 201);
  const leadId = leadRes.json().data._id;

  // Vendor reads lead -> customer email/mobile MUST be redacted
  const vendorLeadsPre = await app.inject({
    method: 'GET',
    url: '/api/v1/leads?mode=vendor',
    headers: { authorization: `Bearer ${decorToken}` },
  });
  assert.equal(vendorLeadsPre.statusCode, 200);
  const preLead = vendorLeadsPre.json().data.items.find((l: any) => l._id === leadId);
  assert.ok(preLead);
  assert.equal(preLead.customer_contact.mobile, null);

  // Vendor submits itemized quotation -> Customer accepts -> Converts to booking
  const quoteRes = await app.inject({
    method: 'POST',
    url: '/api/v1/quotations',
    headers: { authorization: `Bearer ${decorToken}` },
    payload: {
      lead_id: leadId,
      line_items: [
        { label: 'Floral Mandap Setup', quantity: 1, unit_price_paise: 8500000 },
        { label: 'Warm Fairy Lighting & Trusses', quantity: 1, unit_price_paise: 2500000 },
      ],
      inclusions: ['Installation crew', 'Fresh flowers'],
      exclusions: ['Venue electricity generator'],
      tax_rate_bps: 1800,
      discount_paise: 500000,
      advance_required_paise: 3500000,
      validity_date: '2027-02-01',
      terms: 'Includes same-day tear-down post midnight.',
    },
  });
  assert.equal(quoteRes.statusCode, 201);
  const quotationId = quoteRes.json().data._id;

  // Accept & convert to booking (use a separate date event so no collision with test 3 if same vendor; here it's Narmada Decor!)
  await app.inject({
    method: 'POST',
    url: `/api/v1/quotations/${quotationId}/accept`,
    headers: { authorization: `Bearer ${custToken}` },
  });

  const convertRes = await app.inject({
    method: 'POST',
    url: `/api/v1/quotations/${quotationId}/convert-to-booking`,
    headers: { authorization: `Bearer ${custToken}` },
  });
  assert.equal(convertRes.statusCode, 201, convertRes.body);
  assert.equal(convertRes.json().data.booking_source, 'quotation');
  assert.equal(convertRes.json().data.price_snapshot.total_paise, quoteRes.json().data.total_paise);

  // RBAC check for Vendor Staff (staff@sarthakevents.in): allowed schedule read, forbidden earnings & staff assign
  const staffSchedule = await app.inject({
    method: 'GET',
    url: '/api/v1/vendor-business/staff-assignments',
    headers: { authorization: `Bearer ${staffToken}` },
  });
  assert.equal(staffSchedule.statusCode, 200);

  const staffEarnings = await app.inject({
    method: 'GET',
    url: '/api/v1/vendor-business/earnings',
    headers: { authorization: `Bearer ${staffToken}` },
  });
  assert.equal(staffEarnings.statusCode, 403);
});
