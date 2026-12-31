import { apiRequest } from '@/lib/api';

export const marketplaceService = {
  getCategories: () => apiRequest<{ categories: any[]; flat: any[] }>('/categories'),
  getLocations: () => apiRequest<{ launch_city: string; launch_localities: any[]; cities: any[]; all: any[] }>('/locations'),
  getCms: (category?: string) => apiRequest<any[]>(`/cms${category ? `?category=${encodeURIComponent(category)}` : ''}`),
  getNavigation: (slug = 'home') =>
    apiRequest<{ navigation: { id: string; name: string; slug: string } | null; items: import('@/constants/headerNav').NavLinkItem[] | null; is_default: boolean }>(`/navigation?slug=${encodeURIComponent(slug)}`),
  searchVendors: (params: Record<string, string | number | undefined>) => {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== '') sp.set(k, String(v));
    }
    return apiRequest<{ items: any[]; pagination: any }>(`/search/vendors?${sp.toString()}`);
  },
  getVendorDetail: (slugOrId: string) => apiRequest<any>(`/vendors/${encodeURIComponent(slugOrId)}`),

  // Events
  listEvents: () => apiRequest<{ items: any[] }>('/events'),
  createEvent: (body: any) => apiRequest('/events', { method: 'POST', body }),
  getEventDetail: (id: string) => apiRequest<any>(`/events/${id}`),
  addEventTask: (eventId: string, body: any) => apiRequest(`/events/${eventId}/tasks`, { method: 'POST', body }),
  updateEventTask: (eventId: string, taskId: string, body: any) =>
    apiRequest(`/events/${eventId}/tasks/${taskId}`, { method: 'PATCH', body }),
  addEventRequirement: (eventId: string, body: any) =>
    apiRequest(`/events/${eventId}/requirements`, { method: 'POST', body }),

  // Leads, Quotations & Bookings
  listLeads: (mode?: 'customer' | 'vendor') => apiRequest<{ items: any[] }>(`/leads${mode ? `?mode=${mode}` : ''}`),
  createLead: (body: any) => apiRequest('/leads', { method: 'POST', body }),
  grantLeadConsent: (leadId: string, vendor_id: string) =>
    apiRequest(`/leads/${leadId}/consent`, { method: 'POST', body: { vendor_id, share_exact_venue: true } }),
  listQuotations: (eventId?: string) => apiRequest<{ items: any[] }>(`/quotations${eventId ? `?event_id=${eventId}` : ''}`),
  submitQuotation: (body: any) => apiRequest('/quotations', { method: 'POST', body }),
  acceptQuotation: (id: string) => apiRequest(`/quotations/${id}/accept`, { method: 'POST' }),
  rejectQuotation: (id: string) => apiRequest(`/quotations/${id}/reject`, { method: 'POST' }),
  convertQuotationToBooking: (id: string) => apiRequest(`/quotations/${id}/convert-to-booking`, { method: 'POST' }),

  listBookings: () => apiRequest<{ items: any[] }>('/bookings'),
  createBooking: (body: any) => apiRequest('/bookings', { method: 'POST', body }),
  acceptBooking: (id: string) => apiRequest(`/bookings/${id}/accept`, { method: 'POST', body: {} }),
  rejectBooking: (id: string, reason?: string) => apiRequest(`/bookings/${id}/reject`, { method: 'POST', body: { reason } }),
  cancelBooking: (id: string, reason?: string) => apiRequest(`/bookings/${id}/cancel`, { method: 'POST', body: { reason } }),
  completeBooking: (id: string) => apiRequest(`/bookings/${id}/complete`, { method: 'POST', body: {} }),

  // Payments & Reviews
  initiatePayment: (body: any) => apiRequest<any>('/payments/initiate', { method: 'POST', body }),
  sandboxConfirmPayment: (gateway_order_id: string) =>
    apiRequest<any>('/payments/sandbox-confirm', { method: 'POST', body: { gateway_order_id } }),
  createReview: (body: any) => apiRequest('/reviews', { method: 'POST', body }),

  // Vendor Portal & SaaS
  getMyVendor: () => apiRequest<any>('/vendors/me'),
  createVendorProfile: (body: any) => apiRequest('/vendors', { method: 'POST', body }),
  updateVendorProfile: (vendorId: string, body: any) => apiRequest(`/vendors/${vendorId}`, { method: 'PATCH', body }),
  submitVerification: (vendorId: string, body: any) =>
    apiRequest(`/vendors/${vendorId}/verification`, { method: 'POST', body }),
  createService: (vendorId: string, body: any) => apiRequest(`/vendors/${vendorId}/services`, { method: 'POST', body }),
  createPackage: (serviceId: string, body: any) => apiRequest(`/services/${serviceId}/packages`, { method: 'POST', body }),
  createPortfolioItem: (vendorId: string, body: any) => apiRequest(`/vendors/${vendorId}/portfolio`, { method: 'POST', body }),
  getVendorDashboard: () => apiRequest<any>('/vendor-business/dashboard'),
  getVendorEarnings: () => apiRequest<any>('/vendor-business/earnings'),
  listVendorCustomers: () => apiRequest<any[]>('/vendor-business/customers'),
  createVendorCustomer: (body: any) => apiRequest('/vendor-business/customers', { method: 'POST', body }),
  listVendorResources: () => apiRequest<any[]>('/vendor-business/resources'),
  createVendorResource: (body: any) => apiRequest('/vendor-business/resources', { method: 'POST', body }),
  listStaffAndTasks: () => apiRequest<any>('/vendor-business/staff-assignments'),
  assignStaff: (body: any) => apiRequest('/vendor-business/staff-assignments', { method: 'POST', body }),
  createBookingTask: (body: any) => apiRequest('/vendor-business/tasks', { method: 'POST', body }),
  updateBookingTaskStatus: (taskId: string, status: string) =>
    apiRequest(`/vendor-business/tasks/${taskId}`, { method: 'PATCH', body: { status } }),
  getVendorCalendar: () => apiRequest<any>('/calendar'),
  blockCalendarDate: (body: any) => apiRequest('/calendar/block', { method: 'POST', body }),
  listSubscriptionPlans: () => apiRequest<any[]>('/subscriptions/plans'),
  activateSubscription: (plan_code: string) =>
    apiRequest('/subscriptions/activate', { method: 'POST', body: { plan_code } }),
  uploadFile: (file: File, purpose: string, visibility: 'public' | 'private' = 'public', vendorId?: string) => {
    const fd = new FormData();
    fd.append('file', file);
    const q = new URLSearchParams({ purpose, visibility, ...(vendorId ? { vendor_id: vendorId } : {}) });
    return apiRequest<any>(`/uploads?${q.toString()}`, { method: 'POST', formData: fd });
  },
};
