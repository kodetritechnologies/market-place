import { ObjectId } from 'mongodb';
import { closeDatabase, connectToDatabase } from '../config/database.js';
import { ORG_ROLES, PERMISSIONS, PLATFORM_ROLES } from '../constants/roles.js';
import { hashPassword } from '../helpers/password.helper.js';
import { slugify } from '../helpers/slug.helper.js';
import { col } from './collections.js';
import { ensureIndexes } from './indexes.js';

const CATEGORY_TREE: Array<{
  name: string;
  slug: string;
  icon: string;
  description: string;
  commissionBps: number;
  subcategories: string[];
}> = [
  {
    name: 'Event Management',
    slug: 'event-management',
    icon: 'calendar-check',
    description: 'End-to-end planning, execution, and coordination for weddings, corporate summits, and social celebrations.',
    commissionBps: 700,
    subcategories: ['Wedding planners', 'Corporate event organizers', 'Birthday planners', 'College fest organizers', 'Exhibition organizers', 'Conference organizers'],
  },
  {
    name: 'Photography & Videography',
    slug: 'photography-videography',
    icon: 'camera',
    description: 'Candid wedding photography, pre-wedding shoots, drone coverage, and commercial event films.',
    commissionBps: 800,
    subcategories: ['Wedding photography', 'Pre-wedding photography', 'Cinematography', 'Drone photography', 'Product photography', 'Event videography', 'Photo booth services'],
  },
  {
    name: 'Music & Entertainment',
    slug: 'music-entertainment',
    icon: 'music',
    description: 'DJs, live bands, singers, anchors, celebrity performers, and folk or stage artists.',
    commissionBps: 800,
    subcategories: ['DJs', 'Live bands', 'Singers', 'Anchors and hosts', 'Celebrity artists', 'Dancers', 'Stand-up comedians'],
  },
  {
    name: 'Decoration & Design',
    slug: 'decoration-design',
    icon: 'sparkles',
    description: 'Floral styling, mandap architecture, stage design, balloon styling, and lighting aesthetics.',
    commissionBps: 700,
    subcategories: ['Wedding decorators', 'Stage decorators', 'Floral decorators', 'Balloon decorators', 'Lighting designers', 'Mandap decorators', 'Theme designers'],
  },
  {
    name: 'Food & Catering',
    slug: 'food-catering',
    icon: 'utensils',
    description: 'Traditional multi-cuisine wedding buffets, corporate catering, live counters, and artisan bakery.',
    commissionBps: 600,
    subcategories: ['Wedding catering', 'Corporate catering', 'Birthday catering', 'Live food counters', 'Beverage services', 'Bakery and cakes'],
  },
  {
    name: 'Beauty & Personal Services',
    slug: 'beauty-personal-services',
    icon: 'palette',
    description: 'Bridal makeup artists, hair stylists, traditional mehndi artists, and groom styling.',
    commissionBps: 800,
    subcategories: ['Makeup artists', 'Bridal makeup', 'Hair stylists', 'Mehndi artists', 'Groom styling'],
  },
  {
    name: 'Venue & Accommodation',
    slug: 'venue-accommodation',
    icon: 'building-2',
    description: 'Banquet halls, wedding lawns, boutique resorts, conference centers, and private farmhouses.',
    commissionBps: 500,
    subcategories: ['Banquet halls', 'Wedding lawns', 'Hotels', 'Resorts', 'Conference halls', 'Farmhouses'],
  },
  {
    name: 'Sound, Lighting & Equipment',
    slug: 'sound-lighting-equipment',
    icon: 'speaker',
    description: 'Concert sound systems, LED video walls, stage trusses, generators, furniture, and tent houses.',
    commissionBps: 700,
    subcategories: ['Sound systems', 'LED walls', 'Stage lighting', 'Projectors', 'Generators', 'DJ equipment', 'Furniture rentals', 'Tent houses'],
  },
  {
    name: 'Transportation',
    slug: 'transportation',
    icon: 'car',
    description: 'Vintage and luxury wedding cars, guest shuttle coaches, and corporate travel fleets.',
    commissionBps: 600,
    subcategories: ['Luxury cars', 'Wedding cars', 'Guest transportation', 'Bus rentals', 'Travel services'],
  },
  {
    name: 'Other Event Services',
    slug: 'other-event-services',
    icon: 'package',
    description: 'Invitation stationery, return gifts, licensed cold pyro, event security, housekeeping, and staffing.',
    commissionBps: 700,
    subcategories: ['Invitation designers', 'Gift and return-gift suppliers', 'Fireworks providers', 'Event security', 'Cleaning services', 'Event staffing'],
  },
];

export async function seedDatabase(): Promise<void> {
  await connectToDatabase();
  await ensureIndexes();

  const now = new Date();
  const systemRoles = [
    { name: PLATFORM_ROLES.SUPER_ADMIN, display_name: 'Super Admin', scope: 'platform' as const, permissions: [PERMISSIONS.ADMIN_ALL] },
    {
      name: PLATFORM_ROLES.PLATFORM_OPS,
      display_name: 'Platform Operations',
      scope: 'platform' as const,
      permissions: [
        PERMISSIONS.ADMIN_VERIFY_VENDOR,
        PERMISSIONS.ADMIN_MANAGE_CATEGORIES,
        PERMISSIONS.ADMIN_MANAGE_LOCATIONS,
        PERMISSIONS.ADMIN_MODERATE,
        PERMISSIONS.ADMIN_AUDIT_READ,
      ],
    },
    {
      name: PLATFORM_ROLES.CUSTOMER,
      display_name: 'Customer',
      scope: 'platform' as const,
      permissions: [PERMISSIONS.EVENT_READ, PERMISSIONS.EVENT_WRITE, PERMISSIONS.BOOKING_CREATE, PERMISSIONS.BOOKING_READ, PERMISSIONS.QUOTATION_DECIDE],
    },
    {
      name: ORG_ROLES.CUSTOMER_OWNER,
      display_name: 'Organization Owner',
      scope: 'organization' as const,
      permissions: [PERMISSIONS.EVENT_READ, PERMISSIONS.EVENT_WRITE, PERMISSIONS.BOOKING_CREATE, PERMISSIONS.BOOKING_READ, PERMISSIONS.QUOTATION_DECIDE, PERMISSIONS.VENDOR_TEAM_MANAGE],
    },
    {
      name: ORG_ROLES.CUSTOMER_MEMBER,
      display_name: 'Organization Coordinator',
      scope: 'organization' as const,
      permissions: [PERMISSIONS.EVENT_READ, PERMISSIONS.EVENT_WRITE, PERMISSIONS.BOOKING_CREATE, PERMISSIONS.BOOKING_READ],
    },
    {
      name: ORG_ROLES.INDIVIDUAL_VENDOR,
      display_name: 'Individual Vendor',
      scope: 'organization' as const,
      permissions: [
        PERMISSIONS.VENDOR_PROFILE_WRITE,
        PERMISSIONS.VENDOR_SERVICES_WRITE,
        PERMISSIONS.VENDOR_PORTFOLIO_WRITE,
        PERMISSIONS.VENDOR_CALENDAR_WRITE,
        PERMISSIONS.BOOKING_READ,
        PERMISSIONS.BOOKING_MANAGE,
        PERMISSIONS.QUOTATION_SUBMIT,
        PERMISSIONS.VENDOR_FINANCE_READ,
        PERMISSIONS.VENDOR_CUSTOMERS_MANAGE,
      ],
    },
    {
      name: ORG_ROLES.COMPANY_OWNER,
      display_name: 'Company / Agency Owner',
      scope: 'organization' as const,
      permissions: [
        PERMISSIONS.VENDOR_PROFILE_WRITE,
        PERMISSIONS.VENDOR_SERVICES_WRITE,
        PERMISSIONS.VENDOR_PORTFOLIO_WRITE,
        PERMISSIONS.VENDOR_CALENDAR_WRITE,
        PERMISSIONS.VENDOR_TEAM_MANAGE,
        PERMISSIONS.VENDOR_STAFF_ASSIGN,
        PERMISSIONS.BOOKING_READ,
        PERMISSIONS.BOOKING_MANAGE,
        PERMISSIONS.QUOTATION_SUBMIT,
        PERMISSIONS.VENDOR_FINANCE_READ,
        PERMISSIONS.VENDOR_CUSTOMERS_MANAGE,
      ],
    },
    {
      name: ORG_ROLES.VENDOR_MANAGER,
      display_name: 'Operations Manager',
      scope: 'organization' as const,
      permissions: [
        PERMISSIONS.VENDOR_SERVICES_WRITE,
        PERMISSIONS.VENDOR_PORTFOLIO_WRITE,
        PERMISSIONS.VENDOR_CALENDAR_WRITE,
        PERMISSIONS.VENDOR_STAFF_ASSIGN,
        PERMISSIONS.BOOKING_READ,
        PERMISSIONS.BOOKING_MANAGE,
        PERMISSIONS.QUOTATION_SUBMIT,
        PERMISSIONS.VENDOR_CUSTOMERS_MANAGE,
      ],
    },
    { name: ORG_ROLES.VENDOR_STAFF, display_name: 'Vendor Staff', scope: 'organization' as const, permissions: [PERMISSIONS.BOOKING_READ] },
  ];

  const roleMap = new Map<string, ObjectId>();
  for (const r of systemRoles) {
    const existing = await col('roles').findOne({ organization_id: null, name: r.name });
    if (existing) {
      await col('roles').updateOne({ _id: existing._id }, { $set: { display_name: r.display_name, permissions: r.permissions, scope: r.scope } });
      roleMap.set(r.name, existing._id);
    } else {
      const id = new ObjectId();
      await col('roles').insertOne({ _id: id, organization_id: null, ...r, is_system: true, created_at: now });
      roleMap.set(r.name, id);
    }
  }

  const categoryIdMap = new Map<string, ObjectId>();
  let order = 1;
  for (const cat of CATEGORY_TREE) {
    let parent = await col('categories').findOne({ slug: cat.slug });
    if (!parent) {
      const parentId = new ObjectId();
      await col('categories').insertOne({
        _id: parentId,
        name: cat.name,
        slug: cat.slug,
        parent_id: null,
        description: cat.description,
        icon: cat.icon,
        default_commission_bps: cat.commissionBps,
        status: 'active',
        sort_order: order,
        created_at: now,
        updated_at: now,
      });
      parent = await col('categories').findOne({ _id: parentId });
    }
    if (parent) {
      categoryIdMap.set(cat.slug, parent._id);
      let subOrder = 1;
      for (const subName of cat.subcategories) {
        const subSlug = `${cat.slug}-${slugify(subName)}`;
        const existingSub = await col('categories').findOne({ slug: subSlug });
        if (!existingSub) {
          const subId = new ObjectId();
          await col('categories').insertOne({
            _id: subId,
            name: subName,
            slug: subSlug,
            parent_id: parent._id,
            description: `${subName} specialists under ${cat.name}`,
            icon: cat.icon,
            default_commission_bps: cat.commissionBps,
            status: 'active',
            sort_order: subOrder,
            created_at: now,
            updated_at: now,
          });
          categoryIdMap.set(subSlug, subId);
        } else {
          categoryIdMap.set(subSlug, existingSub._id);
        }
        subOrder++;
      }
    }
    order++;
  }

  const cities = [
    {
      name: 'Indore',
      state: 'Madhya Pradesh',
      lng: 75.8577,
      lat: 22.7196,
      isLaunch: true,
      localities: [
        { name: 'Vijay Nagar', lng: 75.8937, lat: 22.7533 },
        { name: 'Palasia', lng: 75.8839, lat: 22.7244 },
        { name: 'Scheme 54', lng: 75.8911, lat: 22.7485 },
        { name: 'AB Road', lng: 75.8898, lat: 22.7351 },
        { name: 'Bhawarkua', lng: 75.8655, lat: 22.6927 },
        { name: 'Rajwada', lng: 75.8473, lat: 22.7177 },
        { name: 'Nipania', lng: 75.9154, lat: 22.7592 },
        { name: 'Super Corridor', lng: 75.8141, lat: 22.7662 },
        { name: 'Rau', lng: 75.8037, lat: 22.6401 },
        { name: 'Bypass Road', lng: 75.9325, lat: 22.7124 },
      ],
    },
    { name: 'Bhopal', state: 'Madhya Pradesh', lng: 77.4126, lat: 23.2599, isLaunch: false, localities: [{ name: 'Arera Colony', lng: 77.4344, lat: 23.2156 }] },
    { name: 'Ujjain', state: 'Madhya Pradesh', lng: 75.7885, lat: 23.1765, isLaunch: false, localities: [{ name: 'Freeganj', lng: 75.7924, lat: 23.1793 }] },
    { name: 'Jaipur', state: 'Rajasthan', lng: 75.7873, lat: 26.9124, isLaunch: false, localities: [{ name: 'Malviya Nagar', lng: 75.8174, lat: 26.8549 }] },
    { name: 'Mumbai', state: 'Maharashtra', lng: 72.8777, lat: 19.076, isLaunch: false, localities: [{ name: 'Bandra West', lng: 72.8304, lat: 19.0596 }] },
    { name: 'Delhi NCR', state: 'Delhi', lng: 77.209, lat: 28.6139, isLaunch: false, localities: [{ name: 'South Delhi', lng: 77.2167, lat: 28.5355 }] },
  ];

  const cityIdMap = new Map<string, ObjectId>();
  let citySort = 1;
  for (const c of cities) {
    const citySlug = slugify(c.name);
    let cityDoc = await col('locations').findOne({ slug: citySlug });
    if (!cityDoc) {
      const cityId = new ObjectId();
      await col('locations').insertOne({
        _id: cityId,
        name: c.name,
        slug: citySlug,
        city: c.name,
        state: c.state,
        country: 'India',
        type: 'city',
        parent_city_id: null,
        coordinates: { type: 'Point', coordinates: [c.lng, c.lat] },
        is_active_launch: c.isLaunch,
        status: 'active',
        sort_order: citySort,
        created_at: now,
      });
      cityDoc = await col('locations').findOne({ _id: cityId });
    }
    if (cityDoc) {
      cityIdMap.set(c.name, cityDoc._id);
      let locSort = 1;
      for (const loc of c.localities) {
        const locSlug = `${citySlug}-${slugify(loc.name)}`;
        const existingLoc = await col('locations').findOne({ slug: locSlug });
        if (!existingLoc) {
          await col('locations').insertOne({
            _id: new ObjectId(),
            name: loc.name,
            slug: locSlug,
            city: c.name,
            state: c.state,
            country: 'India',
            type: 'locality',
            parent_city_id: cityDoc._id,
            coordinates: { type: 'Point', coordinates: [loc.lng, loc.lat] },
            is_active_launch: c.isLaunch,
            status: 'active',
            sort_order: locSort,
            created_at: now,
          });
        }
        locSort++;
      }
    }
    citySort++;
  }

  const plans = [
    {
      code: 'free',
      name: 'Free Starter',
      description: 'Essential listing and booking foundation for independent event professionals.',
      price_paise: 0,
      billing_period: 'monthly' as const,
      feature_limits: { max_portfolio_items: 6, max_services: 3, max_staff_accounts: 1, monthly_lead_credits: 5, advanced_analytics: false, team_management: false },
      features: ['Verified public profile', 'Up to 6 portfolio projects', 'Basic enquiry & direct booking management', '5 monthly lead responses'],
      sort_order: 1,
    },
    {
      code: 'professional',
      name: 'Professional',
      description: 'Built for active wedding & corporate professionals growing across Indore & MP.',
      price_paise: 79900,
      billing_period: 'monthly' as const,
      feature_limits: { max_portfolio_items: 30, max_services: 15, max_staff_accounts: 3, monthly_lead_credits: 25, advanced_analytics: true, team_management: false },
      features: ['Expanded portfolio capacity (30 projects)', 'Availability & double-booking protection calendar', '25 qualified lead credits / month', 'Conversion & response time analytics'],
      sort_order: 2,
    },
    {
      code: 'business_agency',
      name: 'Business / Agency',
      description: 'Complete multi-staff business management SaaS for agencies, studios, and catering houses.',
      price_paise: 199900,
      billing_period: 'monthly' as const,
      feature_limits: { max_portfolio_items: 100, max_services: 50, max_staff_accounts: 25, monthly_lead_credits: 80, advanced_analytics: true, team_management: true },
      features: ['Multiple staff accounts & granular RBAC', 'Booking operations checklists & crew assignments', 'Resource capacity calendar (teams & equipment)', 'Vendor CRM, payouts & GST reporting'],
      sort_order: 3,
    },
  ];

  const planIdMap = new Map<string, ObjectId>();
  for (const p of plans) {
    const existingPlan = await col('subscription_plans').findOne({ code: p.code });
    if (existingPlan) {
      planIdMap.set(p.code, existingPlan._id);
    } else {
      const pid = new ObjectId();
      await col('subscription_plans').insertOne({ _id: pid, ...p, status: 'active', created_at: now });
      planIdMap.set(p.code, pid);
    }
  }

  for (const s of [
    { key: 'default_commission_bps', value: 700, description: 'Default platform booking commission (7% = 700 bps)' },
    { key: 'default_gst_bps', value: 1800, description: 'Default GST rate on services (18% = 1800 bps)' },
    { key: 'featured_listing_weekly_paise', value: 149900, description: 'Weekly sponsored featured listing fee' },
    { key: 'launch_city', value: 'Indore', description: 'Primary launch city' },
    { key: 'support_email', value: 'support@aayojan.kodetri.com', description: 'Platform support email' },
  ]) {
    await col('platform_settings').updateOne({ key: s.key }, { $setOnInsert: { _id: new ObjectId(), ...s, updated_at: now } }, { upsert: true });
  }

  for (const c of [
    {
      slug: 'indore-wedding-planning-guide',
      title: 'The Complete Indore Wedding Vendor & Budget Guide',
      category: 'guide' as const,
      summary: 'How families in Indore plan venues along Bypass & AB Road, coordinate independent contracts, and avoid double-booking risks.',
      body: 'Planning a multi-day celebration in Indore requires balancing peak-season venue dates across Vijay Nagar, Bypass Road, and Super Corridor with reliable independent contracts for photography, catering, decor, and entertainment. Always confirm itemized inclusions, GST disclosures, and advance milestones inside separate vendor bookings so every contract stays transparent.',
    },
    {
      slug: 'corporate-offsite-indore-checklist',
      title: 'Corporate Conferences & Institutional Events in Madhya Pradesh',
      category: 'guide' as const,
      summary: 'Procurement, GST invoicing, sound/LED wall specs, and multi-vendor coordination for corporate and college teams.',
      body: 'Business customers can register an organization workspace, invite colleagues with controlled permissions, publish unified event requirements, and compare itemized quotations side-by-side before issuing confirmed bookings.',
    },
    {
      slug: 'about-AAYOJAN-platform',
      title: 'About AAYOJAN Event Ecosystem',
      category: 'about' as const,
      summary: 'Connecting verified event professionals and customers with transparent pricing, contracts, and business operations.',
      body: 'AAYOJAN brings verified independent professionals and event agencies together with individual families and corporate organizers. Launching first in Indore, Madhya Pradesh, every vendor undergoes document verification before appearing in public search, and every booking is backed by server-verified availability locks and clear payment milestones.',
    },
  ]) {
    await col('cms_contents').updateOne(
      { slug: c.slug },
      { $setOnInsert: { _id: new ObjectId(), ...c, status: 'published', is_editorial: true, published_at: now, created_at: now, updated_at: now } },
      { upsert: true }
    );
  }

  const STUDIO_IMAGE_MAP: Array<{
    slug: string;
    coverImage: string;
    portfolioTitle: string;
    portfolioCategory: string;
    portfolioLocation: string;
    portfolioDesc: string;
  }> = [
    {
      slug: 'malwa-lens-craft-studio-indore',
      coverImage: '/uploads/public/studio-malwa-lens.jpg',
      portfolioTitle: 'Vijay Nagar Heritage Courtyard Wedding',
      portfolioCategory: 'Wedding Photography',
      portfolioLocation: 'Vijay Nagar, Indore',
      portfolioDesc: 'Golden hour couple pheras & candid marigold celebration film captured in 4K.',
    },
    {
      slug: 'narmada-floral-mandap-design-indore',
      coverImage: '/uploads/public/studio-narmada-decor.jpg',
      portfolioTitle: 'Marigold & Brass Heritage Mandap Pavilion',
      portfolioCategory: 'Wedding Decor',
      portfolioLocation: 'Palasia, Indore',
      portfolioDesc: 'Custom fresh marigold canopy, brass temple bells, and pastel rose floral stage.',
    },
    {
      slug: 'indori-zayka-royal-caterers-indore',
      coverImage: '/uploads/public/studio-indori-zayka.jpg',
      portfolioTitle: 'Malwa Royal Feast & Live Chaat Counters',
      portfolioCategory: 'Wedding Catering',
      portfolioLocation: 'AB Road, Indore',
      portfolioDesc: 'Hammered copper buffet spread serving 1,200 guests with traditional Indori chaat & saffron sweets.',
    },
    {
      slug: 'kabir-beats-sangeet-audio-indore',
      coverImage: '/uploads/public/studio-kabir-sangeet.jpg',
      portfolioTitle: 'Indigo & Amber Sangeet Cocktail Console',
      portfolioCategory: 'Music & DJ',
      portfolioLocation: 'Scheme 54, Indore',
      portfolioDesc: 'Line-array acoustic concert stage, Pioneer CDJ setup, and synchronized cold sparkles.',
    },
    {
      slug: 'malwa-heritage-lawn-banquets-indore',
      coverImage: '/uploads/public/studio-malwa-heritage.jpg',
      portfolioTitle: '35,000 sq.ft Heritage Lawn at Dusk',
      portfolioCategory: 'Venue & Lawns',
      portfolioLocation: 'Bypass Road, Indore',
      portfolioDesc: 'Manicured reception lawn & chandelier-lit sandstone banquet pavilion for up to 1,200 guests.',
    },
    {
      slug: 'nandini-bridal-artistry-indore',
      coverImage: '/uploads/public/studio-nandini-bridal.jpg',
      portfolioTitle: 'Signature Gold & Kundan Bridal Styling',
      portfolioCategory: 'Bridal Makeup',
      portfolioLocation: 'Nipania, Indore',
      portfolioDesc: 'HD airbrush bridal glam, heirloom saree draping, and mehendi styling session.',
    },
    {
      slug: 'kalyani-tent-power-house-indore',
      coverImage: '/uploads/public/studio-kalyani-tents.jpg',
      portfolioTitle: 'Waterproof German Hanger Crystal Pavilion',
      portfolioCategory: 'Tent Houses',
      portfolioLocation: 'Bhawarkua, Indore',
      portfolioDesc: 'Draped silk marquee ceiling with crystal chandeliers and formal banquet dining tables.',
    },
  ];

  const existingAdmin = await col('users').findOne({ email: 'admin@aayojan.kodetri.com' });
  if (existingAdmin) {
    // Backfill real vendor cover images & sample vendor-supplied portfolio showcase on existing databases
    for (const art of STUDIO_IMAGE_MAP) {
      const vp = await col('vendor_profiles').findOne({ slug: art.slug });
      if (!vp) continue;
      if (!vp.cover_image) {
        await col('vendor_profiles').updateOne({ _id: vp._id }, { $set: { cover_image: art.coverImage, updated_at: now } });
      }
      const hasPortfolio = await col('vendor_portfolio').countDocuments({ vendor_id: vp._id });
      if (hasPortfolio === 0) {
        await col('vendor_portfolio').insertOne({
          _id: new ObjectId(),
          vendor_id: vp._id,
          title: art.portfolioTitle,
          description: art.portfolioDesc,
          media_assets: [{ media_type: 'image', url: art.coverImage, caption: art.portfolioTitle }],
          event_category: art.portfolioCategory,
          event_date: new Date(Date.now() - 20 * 86400_000),
          event_location: art.portfolioLocation,
          moderation_status: 'approved',
          uploaded_by: vp.owner_user_id,
          is_vendor_supplied: true,
          created_at: now,
          updated_at: now,
        });
      }
    }
    return;
  }

  const indoreId = cityIdMap.get('Indore')!;
  const demoPassHash = await hashPassword('Aayojan@2026');

  const adminId = new ObjectId();
  const customerId = new ObjectId();
  const corpUserId = new ObjectId();
  const photoOwnerId = new ObjectId();
  const decorOwnerId = new ObjectId();
  const caterOwnerId = new ObjectId();
  const djOwnerId = new ObjectId();
  const venueOwnerId = new ObjectId();
  const makeupOwnerId = new ObjectId();
  const pendingVendorOwnerId = new ObjectId();
  const staffUserId = new ObjectId();

  await col('users').insertMany([
    { _id: adminId, full_name: 'Aarav Kulkarni (Admin)', email: 'admin@aayojan.kodetri.com', mobile: '9826000001', password_hash: demoPassHash, email_verified: true, mobile_verified: true, platform_role: PLATFORM_ROLES.SUPER_ADMIN, status: 'active', created_at: now, updated_at: now },
    { _id: customerId, full_name: 'Ananya Sharma', email: 'customer@aayojan.kodetri.com', mobile: '9826000002', password_hash: demoPassHash, email_verified: true, mobile_verified: true, platform_role: PLATFORM_ROLES.CUSTOMER, status: 'active', created_at: now, updated_at: now },
    { _id: corpUserId, full_name: 'Rohan Deshmukh (TechCorp)', email: 'corporate@aayojan.kodetri.com', mobile: '9826000003', password_hash: demoPassHash, email_verified: true, mobile_verified: true, platform_role: PLATFORM_ROLES.CUSTOMER, status: 'active', created_at: now, updated_at: now },
    { _id: photoOwnerId, full_name: 'Vikramaditya Joshi', email: 'malwalens@aayojan.kodetri.com', mobile: '9826000004', password_hash: demoPassHash, email_verified: true, mobile_verified: true, platform_role: PLATFORM_ROLES.CUSTOMER, status: 'active', created_at: now, updated_at: now },
    { _id: decorOwnerId, full_name: 'Meera Patidar', email: 'narmadadecor@aayojan.kodetri.com', mobile: '9826000005', password_hash: demoPassHash, email_verified: true, mobile_verified: true, platform_role: PLATFORM_ROLES.CUSTOMER, status: 'active', created_at: now, updated_at: now },
    { _id: caterOwnerId, full_name: 'Harshvardhan Tiwari', email: 'indorizayka@aayojan.kodetri.com', mobile: '9826000006', password_hash: demoPassHash, email_verified: true, mobile_verified: true, platform_role: PLATFORM_ROLES.CUSTOMER, status: 'active', created_at: now, updated_at: now },
    { _id: djOwnerId, full_name: 'Kabir Verma (DJ K)', email: 'djkabir@aayojan.kodetri.com', mobile: '9826000007', password_hash: demoPassHash, email_verified: true, mobile_verified: true, platform_role: PLATFORM_ROLES.CUSTOMER, status: 'active', created_at: now, updated_at: now },
    { _id: venueOwnerId, full_name: 'Siddharth Holkar', email: 'malwaheritage@aayojan.kodetri.com', mobile: '9826000008', password_hash: demoPassHash, email_verified: true, mobile_verified: true, platform_role: PLATFORM_ROLES.CUSTOMER, status: 'active', created_at: now, updated_at: now },
    { _id: makeupOwnerId, full_name: 'Nandini Agrawal', email: 'nandinibridal@aayojan.kodetri.com', mobile: '9826000009', password_hash: demoPassHash, email_verified: true, mobile_verified: true, platform_role: PLATFORM_ROLES.CUSTOMER, status: 'active', created_at: now, updated_at: now },
    { _id: pendingVendorOwnerId, full_name: 'Devendra Rathore', email: 'kalyanitents@aayojan.kodetri.com', mobile: '9826000010', password_hash: demoPassHash, email_verified: true, mobile_verified: true, platform_role: PLATFORM_ROLES.CUSTOMER, status: 'active', created_at: now, updated_at: now },
    { _id: staffUserId, full_name: 'Prashant Chouhan (Lead Cinematographer)', email: 'staff@aayojan.kodetri.com', mobile: '9826000011', password_hash: demoPassHash, email_verified: true, mobile_verified: true, platform_role: PLATFORM_ROLES.CUSTOMER, status: 'active', created_at: now, updated_at: now },
  ]);

  await col('customer_profiles').insertMany([
    { _id: new ObjectId(), user_id: customerId, customer_type: 'individual', default_city_id: indoreId, preferences: { preferred_categories: ['photography-videography', 'decoration-design'] }, created_at: now, updated_at: now },
    { _id: new ObjectId(), user_id: corpUserId, customer_type: 'business', default_city_id: indoreId, preferences: { preferred_categories: ['event-management', 'food-catering'] }, created_at: now, updated_at: now },
  ]);

  const corpOrgId = new ObjectId();
  await col('organizations').insertOne({
    _id: corpOrgId,
    name: 'Malwa TechSolutions Pvt. Ltd.',
    slug: 'malwa-techsolutions-indore',
    organization_type: 'customer_business',
    owner_user_id: corpUserId,
    address: 'Brilliant Titanium, Scheme 78, Vijay Nagar, Indore',
    city_id: indoreId,
    business_details: { gstin: '23AABCM1234F1Z5', business_email: 'events@malwatech.in', business_mobile: '9826000003' },
    status: 'active',
    created_at: now,
    updated_at: now,
  });
  await col('customer_organizations').insertOne({
    _id: new ObjectId(),
    organization_id: corpOrgId,
    created_by: corpUserId,
    billing_details: { billing_name: 'Malwa TechSolutions Pvt. Ltd.', billing_address: 'Vijay Nagar, Indore, MP 452010', gstin: '23AABCM1234F1Z5', billing_email: 'accounts@malwatech.in' },
    status: 'active',
    created_at: now,
    updated_at: now,
  });
  await col('organization_members').insertOne({
    _id: new ObjectId(),
    organization_id: corpOrgId,
    user_id: corpUserId,
    role_id: roleMap.get(ORG_ROLES.CUSTOMER_OWNER)!,
    role_name: ORG_ROLES.CUSTOMER_OWNER,
    status: 'active',
    joined_at: now,
    created_at: now,
    updated_at: now,
  });

  const vendorSeeds = [
    {
      ownerId: photoOwnerId,
      orgName: 'Malwa Lens Craft Studio',
      displayName: 'Malwa Lens Craft Studio',
      slug: 'malwa-lens-craft-studio-indore',
      vendorType: 'company' as const,
      catSlug: 'photography-videography',
      subCatSlug: 'photography-videography-wedding-photography',
      locality: 'Vijay Nagar',
      lng: 75.8937,
      lat: 22.7533,
      experience: 9,
      startingPricePaise: 4500000,
      avgRating: 4.8,
      ratingCount: 24,
      featured: true,
      verificationStatus: 'approved' as const,
      planCode: 'business_agency',
      description: 'Documentary-style wedding photography, 4K cinema films, and aerial drone coverage across Indore, Ujjain, and Bhopal.',
      serviceTitle: 'Wedding Candid & Cinema Coverage',
      serviceModel: 'per_event' as const,
      packages: [
        { name: '2-Day Candid + Traditional Package', pricePaise: 7500000, duration: '2 Days (Haldi, Sangeet & Wedding)', pros: 4, inclusions: ['2 Candid Photographers', '2 Cinematographers', '40-Page Canvera Album', '3-Min Teaser + Full Film'], exclusions: ['Outstation travel beyond 40 km'], deliverables: ['600+ edited high-res photos', '25-35 min wedding film'] },
        { name: 'Single-Day Engagement / Reception', pricePaise: 4500000, duration: '8 Hours', pros: 2, inclusions: ['1 Candid Photographer', '1 Traditional Photographer'], exclusions: ['Printed photo album'], deliverables: ['300+ edited photos'] },
      ],
    },
    {
      ownerId: decorOwnerId,
      orgName: 'Narmada Floral & Mandap Design',
      displayName: 'Narmada Floral & Mandap Design',
      slug: 'narmada-floral-mandap-design-indore',
      vendorType: 'company' as const,
      catSlug: 'decoration-design',
      subCatSlug: 'decoration-design-wedding-decorators',
      locality: 'Palasia',
      lng: 75.8839,
      lat: 22.7244,
      experience: 11,
      startingPricePaise: 6500000,
      avgRating: 4.7,
      ratingCount: 18,
      featured: true,
      verificationStatus: 'approved' as const,
      planCode: 'professional',
      description: 'Bespoke floral mandaps, heritage brass lighting, sangeet stages, and corporate backdrop installations in Indore.',
      serviceTitle: 'Custom Wedding & Stage Decor',
      serviceModel: 'starting_price' as const,
      packages: [
        { name: 'Royal Floral Mandap + Reception Stage', pricePaise: 12500000, duration: 'Full Event Day', pros: 10, inclusions: ['Fresh marigold & tuberose floral mandap', '24x12 ft curated reception stage'], exclusions: ['Generator diesel'], deliverables: ['3D layout blueprint prior to setup'] },
      ],
    },
    {
      ownerId: caterOwnerId,
      orgName: 'Indori Zayka Royal Caterers',
      displayName: 'Indori Zayka Royal Caterers',
      slug: 'indori-zayka-royal-caterers-indore',
      vendorType: 'company' as const,
      catSlug: 'food-catering',
      subCatSlug: 'food-catering-wedding-catering',
      locality: 'AB Road',
      lng: 75.8898,
      lat: 22.7351,
      experience: 14,
      startingPricePaise: 85000,
      avgRating: 4.9,
      ratingCount: 31,
      featured: false,
      verificationStatus: 'approved' as const,
      planCode: 'business_agency',
      description: 'FSSAI-certified Malwa, Rajasthani, North Indian, and live Chappan-style street food counters for 100 to 3,000 guests.',
      serviceTitle: 'Full-Service Wedding & Corporate Catering',
      serviceModel: 'per_plate' as const,
      packages: [
        { name: 'Classic Malwa Silver Buffet (Per Plate)', pricePaise: 85000, duration: 'Single Meal Service', pros: 12, inclusions: ['3 Welcome Drinks', '4 Starters', '2 Live Chaat Counters', '5 Main Course + Dal Bafla'], exclusions: ['Dining tables & tents'], deliverables: ['Pre-event menu tasting for 4 guests'] },
      ],
    },
    {
      ownerId: djOwnerId,
      orgName: 'Kabir Beats & Sangeet Audio',
      displayName: 'Kabir Beats & Sangeet Audio',
      slug: 'kabir-beats-sangeet-audio-indore',
      vendorType: 'individual' as const,
      catSlug: 'music-entertainment',
      subCatSlug: 'music-entertainment-djs',
      locality: 'Scheme 54',
      lng: 75.8911,
      lat: 22.7485,
      experience: 7,
      startingPricePaise: 2500000,
      avgRating: 4.6,
      ratingCount: 15,
      featured: false,
      verificationStatus: 'approved' as const,
      planCode: 'professional',
      description: 'Independent sangeet & corporate DJ with curated Bollywood, Sufi-house, and high-clarity JBL line-array setup.',
      serviceTitle: 'Sangeet & Cocktail DJ Console',
      serviceModel: 'per_event' as const,
      packages: [
        { name: 'Club DJ + Sound & Truss Lighting', pricePaise: 3200000, duration: '5 Hours', pros: 3, inclusions: ['Pioneer CDJ console', '4 JBL tops + 2 dual subs'], exclusions: ['PPL/Novex license'], deliverables: ['Pre-event playlist consultation'] },
      ],
    },
    {
      ownerId: venueOwnerId,
      orgName: 'Malwa Heritage Lawn & Banquets',
      displayName: 'Malwa Heritage Lawn & Banquets',
      slug: 'malwa-heritage-lawn-banquets-indore',
      vendorType: 'company' as const,
      catSlug: 'venue-accommodation',
      subCatSlug: 'venue-accommodation-wedding-lawns',
      locality: 'Bypass Road',
      lng: 75.9325,
      lat: 22.7124,
      experience: 12,
      startingPricePaise: 18000000,
      avgRating: 4.8,
      ratingCount: 19,
      featured: true,
      verificationStatus: 'approved' as const,
      planCode: 'business_agency',
      description: '35,000 sq.ft manicured wedding lawn + pillarless AC banquet hall with 18 luxury guest rooms on Indore Bypass Road.',
      serviceTitle: 'Full Lawn & Banquet Venue Rental',
      serviceModel: 'per_day' as const,
      packages: [
        { name: 'Grand Lawn + Banquet Hall (Up to 1,200 Guests)', pricePaise: 18000000, duration: '24 Hours', pros: 8, inclusions: ['35,000 sq.ft lawn', '8,000 sq.ft AC hall', '2 Bridal suites'], exclusions: ['External decor & catering charges'], deliverables: ['Dedicated venue manager'] },
      ],
    },
    {
      ownerId: makeupOwnerId,
      orgName: 'Nandini Bridal Artistry',
      displayName: 'Nandini Bridal Artistry',
      slug: 'nandini-bridal-artistry-indore',
      vendorType: 'individual' as const,
      catSlug: 'beauty-personal-services',
      subCatSlug: 'beauty-personal-services-bridal-makeup',
      locality: 'Nipania',
      lng: 75.9154,
      lat: 22.7592,
      experience: 6,
      startingPricePaise: 2200000,
      avgRating: 4.9,
      ratingCount: 27,
      featured: false,
      verificationStatus: 'approved' as const,
      planCode: 'free',
      description: 'Certified HD & airbrush bridal makeup artist offering on-venue travel across Indore with international skin-safe kits.',
      serviceTitle: 'Bridal & Family Makeup Packages',
      serviceModel: 'fixed_price' as const,
      packages: [
        { name: 'Signature HD Bridal Makeup + Draping', pricePaise: 2200000, duration: '4 Hours', pros: 2, inclusions: ['HD Bridal Makeup', 'Hairstyling & floral bun'], exclusions: ['Real floral hair accessories'], deliverables: ['15-min skin prep consultation'] },
      ],
    },
    {
      ownerId: pendingVendorOwnerId,
      orgName: 'Kalyani Tent & Power House',
      displayName: 'Kalyani Tent & Power House',
      slug: 'kalyani-tent-power-house-indore',
      vendorType: 'company' as const,
      catSlug: 'sound-lighting-equipment',
      subCatSlug: 'sound-lighting-equipment-tent-houses',
      locality: 'Bhawarkua',
      lng: 75.8655,
      lat: 22.6927,
      experience: 8,
      startingPricePaise: 3500000,
      avgRating: 0,
      ratingCount: 0,
      featured: false,
      verificationStatus: 'submitted' as const,
      planCode: 'free',
      description: 'Waterproof German hanger tents, silent DG generators, and exhibition furniture rentals in Indore.',
      serviceTitle: 'German Hanger & Furniture Setup',
      serviceModel: 'per_event' as const,
      packages: [
        { name: '40x80 ft Waterproof German Hanger', pricePaise: 5500000, duration: '24 Hours', pros: 8, inclusions: ['Aluminum truss structure', 'Sidewall drapes'], exclusions: ['Floor carpeting'], deliverables: ['Structural safety check'] },
      ],
    },
  ];

  const createdVendorIds: Record<string, { vendorId: ObjectId; orgId: ObjectId; serviceId: ObjectId; packageId: ObjectId }> = {};

  for (const v of vendorSeeds) {
    const orgId = new ObjectId();
    const vendorId = new ObjectId();
    const orgType = v.vendorType === 'company' ? 'vendor_company' : 'individual_vendor';
    const roleName = v.vendorType === 'company' ? ORG_ROLES.COMPANY_OWNER : ORG_ROLES.INDIVIDUAL_VENDOR;

    await col('organizations').insertOne({
      _id: orgId,
      name: v.orgName,
      slug: `${v.slug}-org`,
      organization_type: orgType,
      owner_user_id: v.ownerId,
      address: `${v.locality}, Indore, Madhya Pradesh`,
      city_id: indoreId,
      business_details: { business_email: `${v.slug}@aayojan.kodetri.com` },
      status: 'active',
      created_at: now,
      updated_at: now,
    });

    await col('organization_members').insertOne({
      _id: new ObjectId(),
      organization_id: orgId,
      user_id: v.ownerId,
      role_id: roleMap.get(roleName)!,
      role_name: roleName,
      status: 'active',
      joined_at: now,
      created_at: now,
      updated_at: now,
    });

    if (v.slug === 'malwa-lens-craft-studio-indore') {
      await col('organization_members').insertOne({
        _id: new ObjectId(),
        organization_id: orgId,
        user_id: staffUserId,
        role_id: roleMap.get(ORG_ROLES.VENDOR_STAFF)!,
        role_name: ORG_ROLES.VENDOR_STAFF,
        status: 'active',
        invited_by: v.ownerId,
        joined_at: now,
        created_at: now,
        updated_at: now,
      });
    }

    const artMeta = STUDIO_IMAGE_MAP.find((a) => a.slug === v.slug);

    await col('vendor_profiles').insertOne({
      _id: vendorId,
      organization_id: orgId,
      owner_user_id: v.ownerId,
      vendor_type: v.vendorType,
      display_name: v.displayName,
      slug: v.slug,
      description: v.description,
      cover_image: artMeta?.coverImage ?? null,
      experience_years: v.experience,
      verification_status: v.verificationStatus,
      average_rating: v.avgRating,
      rating_count: v.ratingCount,
      starting_price_paise: v.startingPricePaise,
      primary_city_id: indoreId,
      primary_city_name: 'Indore',
      response_metrics: { response_count: v.verificationStatus === 'approved' ? 14 : 0, avg_response_minutes: v.verificationStatus === 'approved' ? 38 : null, response_rate_pct: v.verificationStatus === 'approved' ? 92 : null },
      contact_options: { business_email: `${v.slug}@aayojan.kodetri.com`, whatsapp_opt_in: true },
      is_featured: v.featured,
      featured_until: v.featured ? new Date(Date.now() + 30 * 86400_000) : null,
      direct_booking_enabled: true,
      status: 'active',
      created_at: now,
      updated_at: now,
    });

    if (artMeta) {
      await col('vendor_portfolio').insertOne({
        _id: new ObjectId(),
        vendor_id: vendorId,
        title: artMeta.portfolioTitle,
        description: artMeta.portfolioDesc,
        media_assets: [{ media_type: 'image', url: artMeta.coverImage, caption: artMeta.portfolioTitle }],
        event_category: artMeta.portfolioCategory,
        event_date: new Date(Date.now() - 20 * 86400_000),
        event_location: artMeta.portfolioLocation,
        moderation_status: 'approved',
        uploaded_by: v.ownerId,
        is_vendor_supplied: true,
        created_at: now,
        updated_at: now,
      });
    }

    await col('vendor_verifications').insertOne({
      _id: new ObjectId(),
      vendor_id: vendorId,
      submitted_documents: [
        { document_type: 'identity_proof', title: 'Owner Aadhaar / PAN Verification Record', file_reference: `seed-doc://${v.slug}/identity-proof.pdf`, uploaded_at: now },
        { document_type: 'business_address_proof', title: `${v.locality}, Indore Studio Proof`, file_reference: `seed-doc://${v.slug}/address-proof.pdf`, uploaded_at: now },
      ],
      document_type: v.vendorType === 'company' ? 'business_registration' : 'identity_proof',
      bank_details: { account_holder_name: v.orgName, account_number_last4: '4821', ifsc_code: 'HDFC0000412', bank_name: 'HDFC Bank Vijay Nagar' },
      verification_status: v.verificationStatus,
      reviewer_id: v.verificationStatus === 'approved' ? adminId : null,
      review_notes: v.verificationStatus === 'approved' ? 'Identity, Indore operating address, and bank payout details verified.' : 'Awaiting admin verification review.',
      reviewed_at: v.verificationStatus === 'approved' ? now : null,
      submitted_at: now,
      audit_history: [
        { action: 'submitted', actor_id: v.ownerId, notes: 'Initial onboarding submission', previous_status: 'draft', new_status: 'submitted', timestamp: now },
        ...(v.verificationStatus === 'approved' ? [{ action: 'approved' as const, actor_id: adminId, notes: 'All Indore KYC checks passed', previous_status: 'submitted' as const, new_status: 'approved' as const, timestamp: now }] : []),
      ],
      created_at: now,
      updated_at: now,
    });

    const catId = categoryIdMap.get(v.catSlug)!;
    const subCatId = categoryIdMap.get(v.subCatSlug);
    await col('vendor_categories').insertOne({ _id: new ObjectId(), vendor_id: vendorId, category_id: catId, is_primary: true, status: 'active', created_at: now });
    if (subCatId) {
      await col('vendor_categories').insertOne({ _id: new ObjectId(), vendor_id: vendorId, category_id: subCatId, is_primary: false, status: 'active', created_at: now });
    }

    await col('vendor_service_areas').insertOne({
      _id: new ObjectId(),
      vendor_id: vendorId,
      city_id: indoreId,
      city_name: 'Indore',
      locality: v.locality,
      state: 'Madhya Pradesh',
      service_radius_km: 45,
      travel_charges_paise: 0,
      location: { type: 'Point', coordinates: [v.lng, v.lat] },
      created_at: now,
    });

    const serviceId = new ObjectId();
    await col('vendor_services').insertOne({
      _id: serviceId,
      vendor_id: vendorId,
      category_id: catId,
      subcategory_id: subCatId ?? null,
      title: v.serviceTitle,
      description: v.description,
      pricing_model: v.serviceModel,
      base_price_paise: v.startingPricePaise,
      tax_rate_bps: 1800,
      pricing_disclosures: '18% GST applicable where legally required. Travel outside Indore municipal limits billed separately.',
      status: 'active',
      created_at: now,
      updated_at: now,
    });

    const firstPkgId = new ObjectId();
    for (let idx = 0; idx < v.packages.length; idx++) {
      const pkg = v.packages[idx];
      const pkgId = idx === 0 ? firstPkgId : new ObjectId();
      await col('service_packages').insertOne({
        _id: pkgId,
        service_id: serviceId,
        vendor_id: vendorId,
        package_name: pkg.name,
        description: `${pkg.name} curated for Indore celebrations.`,
        price_paise: pkg.pricePaise,
        pricing_unit: v.serviceModel,
        duration: pkg.duration,
        professionals_count: pkg.pros,
        inclusions: pkg.inclusions,
        exclusions: pkg.exclusions,
        deliverables: pkg.deliverables,
        additional_charges: 'Overtime charged at 10% per extra hour.',
        terms: '25% booking advance to lock calendar date; 75% payable 48 hours prior to event.',
        tax_rate_bps: 1800,
        status: 'active',
        created_at: now,
        updated_at: now,
      });
    }

    const planId = planIdMap.get(v.planCode)!;
    const planObj = plans.find((p) => p.code === v.planCode)!;
    await col('subscriptions').insertOne({
      _id: new ObjectId(),
      organization_id: orgId,
      vendor_id: vendorId,
      plan_id: planId,
      billing_period: 'monthly',
      price_paise: planObj.price_paise,
      start_date: now,
      renewal_date: new Date(Date.now() + 30 * 86400_000),
      status: 'active',
      created_at: now,
      updated_at: now,
    });

    if (v.vendorType === 'company') {
      await col('vendor_resources').insertOne({ _id: new ObjectId(), vendor_id: vendorId, resource_name: 'Primary Crew A', resource_type: 'team', capacity: 1, status: 'active', created_at: now });
    }

    createdVendorIds[v.slug] = { vendorId, orgId, serviceId, packageId: firstPkgId };
  }

  const sampleEventId = new ObjectId();
  const futureDate = new Date(Date.now() + 45 * 86400_000);
  const pastDate = new Date(Date.now() - 10 * 86400_000);

  await col('events').insertOne({
    _id: sampleEventId,
    customer_user_id: customerId,
    customer_organization_id: null,
    event_name: 'Sharma-Patel Winter Wedding',
    event_type: 'Wedding',
    event_date: futureDate,
    start_time: '16:00',
    end_time: '23:30',
    venue: 'Malwa Heritage Lawn, Bypass Road, Indore',
    city_id: indoreId,
    city_name: 'Indore',
    locality: 'Bypass Road',
    guest_count: 500,
    budget_paise: 50000000,
    description: 'Two-day traditional wedding celebration with Sangeet and Main Reception in Indore.',
    requirements_summary: 'Photography, Floral Mandap Decor, and Sangeet DJ',
    visibility: 'private',
    timeline_items: [
      { id: 'tl-1', time: '16:30', title: 'Baraat Welcome & High Tea', owner: 'Family Host' },
      { id: 'tl-2', time: '19:30', title: 'Varmala on Main Lawn', owner: 'Decor & Photo Crew' },
      { id: 'tl-3', time: '21:00', title: 'Dinner Service Opens', owner: 'Catering Captain' },
    ],
    status: 'planning',
    created_at: now,
    updated_at: now,
  });

  await col('event_tasks').insertMany([
    { _id: new ObjectId(), event_id: sampleEventId, title: 'Finalize Sangeet song list with DJ Kabir', assigned_to: 'Ananya Sharma', due_date: new Date(Date.now() + 14 * 86400_000), status: 'pending', created_at: now, updated_at: now },
    { _id: new ObjectId(), event_id: sampleEventId, title: 'Confirm floral color palette with Narmada Decor', assigned_to: 'Ananya Sharma', due_date: new Date(Date.now() + 7 * 86400_000), status: 'in_progress', created_at: now, updated_at: now },
  ]);

  const photoInfo = createdVendorIds['malwa-lens-craft-studio-indore'];
  const decorInfo = createdVendorIds['narmada-floral-mandap-design-indore'];
  const djInfo = createdVendorIds['kabir-beats-sangeet-audio-indore'];

  const sampleLeadId = new ObjectId();
  await col('event_leads').insertOne({
    _id: sampleLeadId,
    event_id: sampleEventId,
    customer_user_id: customerId,
    title: 'Wedding Photography & Decor for 500 Guests in Indore',
    event_type: 'Wedding',
    city_id: indoreId,
    city_name: 'Indore',
    event_date: futureDate,
    guest_count: 500,
    budget_paise: 50000000,
    requirements: 'Need candid photography team and marigold floral mandap styling for Bypass Road venue.',
    target_categories: [categoryIdMap.get('photography-videography')!, categoryIdMap.get('decoration-design')!],
    lead_status: 'quoted',
    visibility_settings: { share_contact_after_consent: true, share_exact_venue: false, consented_vendor_ids: [decorInfo.vendorId], consent_granted_at: now },
    created_at: now,
    updated_at: now,
  });

  const sampleQuoteId = new ObjectId();
  await col('quotations').insertOne({
    _id: sampleQuoteId,
    lead_id: sampleLeadId,
    event_id: sampleEventId,
    vendor_id: decorInfo.vendorId,
    service_id: decorInfo.serviceId,
    quotation_number: 'QT-261129-DEMO01',
    line_items: [
      { label: 'Floral Mandap & Varmala Stage', quantity: 1, unit_price_paise: 9000000, total_paise: 9000000 },
      { label: 'Entrance Tunnel & Ambient Lighting', quantity: 1, unit_price_paise: 2500000, total_paise: 2500000 },
    ],
    inclusions: ['Fresh marigold & roses', 'On-site 8-person setup crew', 'Dismantling after event'],
    exclusions: ['Generator backup fuel'],
    tax_rate_bps: 1800,
    subtotal_paise: 11500000,
    tax_paise: 2070000,
    discount_paise: 500000,
    total_paise: 13070000,
    advance_required_paise: 3500000,
    validity_date: new Date(Date.now() + 15 * 86400_000),
    terms: '25% advance upon acceptance. Balance before setup begins.',
    notes: 'Includes complimentary floral welcome board.',
    quotation_status: 'submitted',
    revision_number: 1,
    created_at: now,
    updated_at: now,
  });

  const confirmedBookingId = new ObjectId();
  const futureSlotStr = futureDate.toISOString().slice(0, 10);
  await col('bookings').insertOne({
    _id: confirmedBookingId,
    booking_number: 'BK-261129-IND001',
    event_id: sampleEventId,
    customer_user_id: customerId,
    vendor_id: photoInfo.vendorId,
    vendor_organization_id: photoInfo.orgId,
    service_id: photoInfo.serviceId,
    package_id: photoInfo.packageId,
    booking_source: 'direct',
    event_date: futureDate,
    start_time: '16:00',
    end_time: '23:30',
    guest_count: 500,
    venue: 'Malwa Heritage Lawn, Bypass Road, Indore',
    event_details: 'Wedding day candid & cinema coverage',
    price_snapshot: { base_price_paise: 7500000, tax_rate_bps: 1800, tax_paise: 1350000, discount_paise: 0, total_paise: 8850000, advance_required_paise: 2212500, pricing_model: 'per_event', package_name: '2-Day Candid + Traditional Package', service_title: 'Wedding Candid & Cinema Coverage' },
    terms_snapshot: { inclusions: ['2 Candid Photographers', '2 Cinematographers', '40-Page Canvera Album'], exclusions: ['Outstation travel beyond 40 km'], deliverables: ['600+ edited high-res photos', '25-35 min wedding film'], terms: '25% booking advance to lock calendar date; 75% payable 48 hours prior to event.', cancellation_policy: 'Advance refundable up to 30 days prior minus gateway charges.' },
    payment_summary: { currency: 'INR', total_paise: 8850000, paid_paise: 2212500, refunded_paise: 0, balance_paise: 6637500, commission_rate_bps: 800, commission_paise: 708000, vendor_net_payable_paise: 8142000 },
    booking_status: 'confirmed',
    accepted_at: now,
    confirmed_at: now,
    booking_checklist: [
      { id: 'chk-1', label: 'Confirm shot list & family portraits', done: true },
      { id: 'chk-2', label: 'Verify drone battery & memory cards', done: false },
    ],
    created_at: now,
    updated_at: now,
  });

  await col('availability_slots').insertOne({
    _id: new ObjectId(),
    vendor_id: photoInfo.vendorId,
    service_id: photoInfo.serviceId,
    resource_id: null,
    slot_date: futureSlotStr,
    start_at: futureDate,
    end_at: futureDate,
    status: 'confirmed',
    booking_id: confirmedBookingId,
    notes: 'Confirmed wedding booking BK-261129-IND001',
    expires_at: null,
    created_at: now,
    updated_at: now,
  });

  await col('vendor_staff_assignments').insertOne({
    _id: new ObjectId(),
    vendor_id: photoInfo.vendorId,
    booking_id: confirmedBookingId,
    staff_user_id: staffUserId,
    assignment_role: 'Lead Cinematographer',
    notes: 'Arrive at 15:00 for venue establishing drone shots.',
    status: 'assigned',
    assigned_by: photoOwnerId,
    created_at: now,
    updated_at: now,
  });

  await col('vendor_booking_tasks').insertOne({
    _id: new ObjectId(),
    vendor_id: photoInfo.vendorId,
    booking_id: confirmedBookingId,
    title: 'Pack dual Sony FX3 rigs and Gimbal',
    assigned_to: staffUserId,
    due_at: new Date(futureDate.getTime() - 86400_000),
    status: 'pending',
    created_at: now,
    updated_at: now,
  });

  const pastEventId = new ObjectId();
  await col('events').insertOne({
    _id: pastEventId,
    customer_user_id: customerId,
    event_name: 'Sharma Family Anniversary Dinner',
    event_type: 'Anniversary',
    event_date: pastDate,
    start_time: '19:00',
    end_time: '23:00',
    venue: 'Sayaji Club Terrace, Vijay Nagar, Indore',
    city_id: indoreId,
    city_name: 'Indore',
    locality: 'Vijay Nagar',
    guest_count: 120,
    budget_paise: 15000000,
    description: '25th Silver Jubilee family dinner and acoustic/DJ evening.',
    visibility: 'private',
    timeline_items: [],
    status: 'completed',
    created_at: pastDate,
    updated_at: pastDate,
  });

  const completedBookingId = new ObjectId();
  await col('bookings').insertOne({
    _id: completedBookingId,
    booking_number: 'BK-261119-IND000',
    event_id: pastEventId,
    customer_user_id: customerId,
    vendor_id: djInfo.vendorId,
    vendor_organization_id: djInfo.orgId,
    service_id: djInfo.serviceId,
    package_id: djInfo.packageId,
    booking_source: 'direct',
    event_date: pastDate,
    start_time: '19:00',
    end_time: '23:00',
    guest_count: 120,
    venue: 'Sayaji Club Terrace, Vijay Nagar, Indore',
    event_details: 'Silver jubilee music & lighting',
    price_snapshot: { base_price_paise: 3200000, tax_rate_bps: 1800, tax_paise: 576000, discount_paise: 0, total_paise: 3776000, advance_required_paise: 944000, pricing_model: 'per_event', package_name: 'Club DJ + Sound & Truss Lighting', service_title: 'Sangeet & Cocktail DJ Console' },
    terms_snapshot: { inclusions: ['Pioneer CDJ console', '4 JBL tops + 2 dual subs'], exclusions: ['Music licensing'], deliverables: ['Backup console on site'], terms: 'Full settlement on event completion.', cancellation_policy: 'Standard 7-day notice.' },
    payment_summary: { currency: 'INR', total_paise: 3776000, paid_paise: 3776000, refunded_paise: 0, balance_paise: 0, commission_rate_bps: 800, commission_paise: 302080, vendor_net_payable_paise: 3473920 },
    booking_status: 'completed',
    accepted_at: pastDate,
    confirmed_at: pastDate,
    completed_at: pastDate,
    booking_checklist: [{ id: 'chk-1', label: 'Sound check completed', done: true }],
    created_at: pastDate,
    updated_at: pastDate,
  });

  await col('reviews').insertOne({
    _id: new ObjectId(),
    booking_id: completedBookingId,
    customer_user_id: customerId,
    vendor_id: djInfo.vendorId,
    rating: 5,
    category_ratings: { service_quality: 5, professionalism: 5, communication: 5, timeliness: 5 },
    comment: 'Seamless setup in Vijay Nagar, balanced audio levels for elders and dance floor, zero delays.',
    images: [],
    moderation_status: 'approved',
    created_at: now,
    updated_at: now,
  });

  const convId = new ObjectId();
  await col('conversations').insertOne({
    _id: convId,
    participant_ids: [customerId, photoOwnerId],
    event_id: sampleEventId,
    booking_id: confirmedBookingId,
    vendor_id: photoInfo.vendorId,
    customer_user_id: customerId,
    conversation_type: 'booking',
    last_message_preview: 'Looking forward to covering your winter wedding at Malwa Heritage Lawn!',
    last_message_at: now,
    created_at: now,
  });
  await col('messages').insertOne({
    _id: new ObjectId(),
    conversation_id: convId,
    sender_id: photoOwnerId,
    message_type: 'text',
    content: 'Looking forward to covering your winter wedding at Malwa Heritage Lawn!',
    attachment_references: [],
    read_by: [photoOwnerId],
    created_at: now,
  });
  await col('notifications').insertOne({
    _id: new ObjectId(),
    user_id: customerId,
    type: 'quotation_received',
    title: 'New Quotation Received',
    message: 'Narmada Floral & Mandap Design sent quotation QT-261129-DEMO01 for your wedding.',
    reference_type: 'quotation',
    reference_id: sampleQuoteId,
    channel: 'in_app',
    read_at: null,
    created_at: now,
  });

  console.log('AAYOJAN MongoDB seed completed successfully.');
}

const isDirect = process.argv[1]?.includes('seed');
if (isDirect) {
  seedDatabase()
    .then(async () => {
      await closeDatabase();
      process.exit(0);
    })
    .catch(async (err) => {
      console.error('Seed failed:', err);
      await closeDatabase();
      process.exit(1);
    });
}
