export const ADMIN_NAV_GROUPS = [
  {
    group: 'Executive',
    items: [
      { href: '/dashboard', label: 'Overview KPIs', icon: 'dashboard' },
      { href: '/reports', label: 'Analytics Reports', icon: 'reports' },
    ],
  },
  {
    group: 'Marketplace Supply',
    items: [
      { href: '/verification', label: 'KYC Queue', icon: 'verification' },
      { href: '/vendors', label: 'Vendor Directory', icon: 'vendors' },
      { href: '/users', label: 'Users & Orgs', icon: 'users' },
      { href: '/categories', label: 'Categories', icon: 'categories' },
      { href: '/services', label: 'Services Catalog', icon: 'services' },
      { href: '/locations', label: 'Locations & Indore', icon: 'locations' },
    ],
  },
  {
    group: 'Operations & Finance',
    items: [
      { href: '/bookings', label: 'Events & Bookings', icon: 'bookings' },
      { href: '/finance', label: 'Payments & Payouts', icon: 'finance' },
    ],
  },
  {
    group: 'Trust & Governance',
    items: [
      { href: '/moderation', label: 'Moderation & Disputes', icon: 'moderation' },
      { href: '/cms', label: 'CMS & Broadcasts', icon: 'cms' },
      { href: '/audit', label: 'Audit Logs & RBAC', icon: 'audit' },
      { href: '/settings', label: 'Platform Settings', icon: 'settings' },
    ],
  },
] as const;

export const ADMIN_DEMO_CREDENTIALS = {
  email: 'admin@sarthakevents.in',
  password: 'Sarthak@2026',
};
