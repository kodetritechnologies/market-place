import { adminApiRequest } from '@/lib/admin/api';

export const adminService = {
  // Vendors & Verification
  listVendors: (q?: string, verification_status?: string) => {
    const sp = new URLSearchParams({ limit: '100' });
    if (q) sp.set('q', q);
    if (verification_status) sp.set('verification_status', verification_status);
    return adminApiRequest<{ items: any[]; pagination: any }>(`/admin/vendors?${sp.toString()}`);
  },
  listPendingVendors: () => adminApiRequest<{ items: any[] }>('/admin/vendors/pending?limit=100'),
  markUnderReview: (id: string, notes?: string) =>
    adminApiRequest(`/admin/vendors/${id}/review`, { method: 'POST', body: { notes } }),
  approveVendor: (id: string, notes?: string) =>
    adminApiRequest(`/admin/vendors/${id}/approve`, { method: 'POST', body: { notes } }),
  rejectVendor: (id: string, notes?: string) =>
    adminApiRequest(`/admin/vendors/${id}/reject`, { method: 'POST', body: { notes } }),
  requestChangesVendor: (id: string, notes?: string) =>
    adminApiRequest(`/admin/vendors/${id}/request-changes`, { method: 'POST', body: { notes } }),
  suspendVendor: (id: string, notes?: string) =>
    adminApiRequest(`/admin/vendors/${id}/suspend`, { method: 'POST', body: { notes } }),
  toggleFeatured: (id: string, is_featured: boolean, featured_days = 30) =>
    adminApiRequest(`/admin/vendors/${id}/featured`, { method: 'PATCH', body: { is_featured, featured_days } }),

  // Catalog
  listCategories: () => adminApiRequest<{ items: any[] }>('/admin/categories?limit=100'),
  createCategory: (body: any) => adminApiRequest('/admin/categories', { method: 'POST', body }),
  updateCategory: (id: string, body: any) => adminApiRequest(`/admin/categories/${id}`, { method: 'PATCH', body }),
  listLocations: () => adminApiRequest<{ items: any[] }>('/admin/locations?limit=100'),
  createLocation: (body: any) => adminApiRequest('/admin/locations', { method: 'POST', body }),
  listServices: () => adminApiRequest<{ items: any[] }>('/admin/services?limit=100'),
  updateServiceStatus: (id: string, status: string) =>
    adminApiRequest(`/admin/services/${id}`, { method: 'PATCH', body: { status } }),

  // Operations & Finance
  listEvents: () => adminApiRequest<{ items: any[] }>('/admin/events?limit=100'),
  listBookings: () => adminApiRequest<{ items: any[] }>('/admin/bookings?limit=100'),
  listQuotations: () => adminApiRequest<{ items: any[] }>('/admin/quotations?limit=100'),
  listPayments: () => adminApiRequest<{ items: any[] }>('/admin/payments?limit=100'),
  listCommissions: () => adminApiRequest<{ items: any[] }>('/admin/commissions?limit=100'),
  listPayouts: () => adminApiRequest<{ items: any[] }>('/admin/payouts?limit=100'),
  processPayout: (body: { vendor_id: string; booking_ids: string[]; notes?: string }) =>
    adminApiRequest('/admin/payouts/process', { method: 'POST', body }),
  listSubscriptions: () => adminApiRequest<{ plans: any[]; subscriptions: any[] }>('/admin/subscriptions'),

  // Moderation, CMS, Governance
  listReviews: () => adminApiRequest<{ items: any[] }>('/admin/reviews?limit=100'),
  moderateReview: (id: string, moderation_status: string, notes?: string) =>
    adminApiRequest(`/admin/reviews/${id}/moderate`, { method: 'PATCH', body: { moderation_status, notes } }),
  listPortfolio: () => adminApiRequest<{ items: any[] }>('/admin/portfolio?limit=100'),
  moderatePortfolio: (id: string, moderation_status: string) =>
    adminApiRequest(`/admin/portfolio/${id}/moderate`, { method: 'PATCH', body: { moderation_status } }),
  listDisputes: () => adminApiRequest<{ items: any[] }>('/admin/disputes?limit=100'),
  updateDispute: (id: string, status: string, resolution?: string) =>
    adminApiRequest(`/admin/disputes/${id}`, { method: 'PATCH', body: { status, resolution } }),
  listTickets: () => adminApiRequest<{ items: any[] }>('/admin/support-tickets?limit=100'),
  updateTicket: (id: string, status: string, resolution_notes?: string) =>
    adminApiRequest(`/admin/support-tickets/${id}`, { method: 'PATCH', body: { status, resolution_notes } }),
  listCms: () => adminApiRequest<any[]>('/admin/cms'),
  upsertCms: (body: any) => adminApiRequest('/admin/cms', { method: 'POST', body }),
  getNavigation: () =>
    adminApiRequest<{ navigations: import('@/constants/headerNav').NavigationGroup[] | null; is_default: boolean; updated_at: string | null }>('/admin/navigation'),
  saveNavigation: (navigations: import('@/constants/headerNav').NavigationGroup[]) =>
    adminApiRequest<{ navigations: import('@/constants/headerNav').NavigationGroup[]; is_default: boolean; updated_at: string }>('/admin/navigation', { method: 'PUT', body: { navigations } }),
  broadcastNotification: (body: { title: string; message: string; target_role: 'all' | 'customer' | 'vendor' }) =>
    adminApiRequest<{ delivered_count: number }>('/admin/notifications/broadcast', { method: 'POST', body }),
  listAuditLogs: () => adminApiRequest<{ items: any[] }>('/admin/audit-logs?limit=100'),
  listRoles: () => adminApiRequest<any[]>('/admin/roles'),
  listSettings: () => adminApiRequest<any[]>('/admin/settings'),
  updateSetting: (key: string, value: unknown, description?: string) =>
    adminApiRequest('/admin/settings', { method: 'PUT', body: { key, value, description } }),
};
