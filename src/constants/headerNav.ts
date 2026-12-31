export interface NavLinkItem {
  id: string;
  label: string;
  href: string;
  open_in_new_tab?: boolean;
  is_active?: boolean;
}

export interface NavigationGroup {
  id: string;
  name: string;
  slug: string;
  is_active?: boolean;
  created_at?: string;
  items: NavLinkItem[];
}

export const DEFAULT_NAVIGATION_GROUPS: NavigationGroup[] = [
  {
    id: 'nav-home',
    name: 'Home',
    slug: 'home',
    is_active: true,
    items: [
      { id: 'link-vendors', label: 'Explore Studios', href: '/vendors', is_active: true },
      { id: 'link-categories', label: 'Categories', href: '/categories', is_active: true },
      { id: 'link-guide', label: 'Editorial', href: '/guide', is_active: true },
      { id: 'link-about', label: 'About', href: '/about', is_active: true },
      { id: 'link-contact', label: 'Support', href: '/contact', is_active: true },
    ],
  },
  {
    id: 'nav-footer-discover',
    name: 'Discover',
    slug: 'footer-discover',
    is_active: true,
    items: [
      { id: 'fd-vendors', label: 'Explore Studios', href: '/vendors', is_active: true },
      { id: 'fd-categories', label: 'Categories', href: '/categories', is_active: true },
      { id: 'fd-guide', label: 'Editorial Guides', href: '/guide', is_active: true },
    ],
  },
  {
    id: 'nav-footer-workspaces',
    name: 'Workspaces',
    slug: 'footer-workspaces',
    is_active: true,
    items: [
      { id: 'fw-dashboard', label: 'Event Planner', href: '/dashboard', is_active: true },
      { id: 'fw-vendor', label: 'Vendor Studio', href: '/vendor', is_active: true },
      { id: 'fw-register', label: 'Join as Vendor', href: '/register', is_active: true },
    ],
  },
  {
    id: 'nav-footer-trust-help',
    name: 'Trust & Help',
    slug: 'footer-trust-help',
    is_active: true,
    items: [
      { id: 'ft-about', label: 'Verification Standards', href: '/about', is_active: true },
      { id: 'ft-contact', label: 'Concierge Support', href: '/contact', is_active: true },
      { id: 'ft-email', label: 'support@aayojan.kodetri.com', href: 'mailto:support@aayojan.kodetri.com', is_active: true },
    ],
  },
];

export const DEFAULT_HEADER_LINKS: NavLinkItem[] = DEFAULT_NAVIGATION_GROUPS[0].items;
export const DEFAULT_FOOTER_GROUPS: NavigationGroup[] = DEFAULT_NAVIGATION_GROUPS.slice(1);
