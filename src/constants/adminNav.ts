export interface AdminNavChildItem {
  href: string;
  label: string;
}

export interface AdminNavItem {
  href: string;
  label: string;
  icon: string;
  children?: readonly AdminNavChildItem[];
}

export interface AdminNavGroup {
  group: string;
  items: readonly AdminNavItem[];
}

export const ADMIN_NAV_GROUPS: readonly AdminNavGroup[] = [
  {
    group: 'Executive',
    items: [
      { href: '/admin/dashboard', label: 'Overview KPIs', icon: 'dashboard' },
      { href: '/admin/reports', label: 'Analytics Reports', icon: 'reports' },
    ],
  },
  {
    group: 'Marketplace Supply',
    items: [
      { href: '/admin/verification', label: 'KYC Queue', icon: 'verification' },
      { href: '/admin/vendors', label: 'Vendor Directory', icon: 'vendors' },
      { href: '/admin/users', label: 'Users & Orgs', icon: 'users' },
      { href: '/admin/categories', label: 'Categories', icon: 'categories' },
      { href: '/admin/services', label: 'Services Catalog', icon: 'services' },
      { href: '/admin/locations', label: 'Locations & Indore', icon: 'locations' },
    ],
  },
  {
    group: 'Operations & Finance',
    items: [
      { href: '/admin/bookings', label: 'Events & Bookings', icon: 'bookings' },
      { href: '/admin/finance', label: 'Payments & Payouts', icon: 'finance' },
    ],
  },
  {
    group: 'Trust & Governance',
    items: [
      { href: '/admin/moderation', label: 'Moderation & Disputes', icon: 'moderation' },
      {
        href: '/admin/cms',
        label: 'CMS',
        icon: 'cms',
        children: [
          { href: '/admin/cms', label: 'Editorial & Broadcasts' },
          { href: '/admin/cms/navigation', label: 'Navigation' },
        ],
      },
      { href: '/admin/audit', label: 'Audit Logs & RBAC', icon: 'audit' },
      {
        href: '/admin/settings',
        label: 'Settings',
        icon: 'settings',
        children: [
          { href: '/admin/settings', label: 'Platform Settings' },
          { href: '/admin/settings/payments', label: 'Payment Gateways' },
        ],
      },
    ],
  },
];

export const ADMIN_DEMO_CREDENTIALS = {
  email: 'admin@aayojan.kodetri.com',
  password: 'Aayojan@2026',
};
