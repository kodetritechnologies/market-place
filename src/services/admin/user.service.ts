import { adminApiRequest } from '@/lib/admin/api';

export const adminUserService = {
  listUsers: (params?: { q?: string; status?: string; page?: number }) => {
    const sp = new URLSearchParams();
    if (params?.q) sp.set('q', params.q);
    if (params?.status) sp.set('status', params.status);
    if (params?.page) sp.set('page', String(params.page));
    return adminApiRequest<{ items: any[]; pagination: any }>(`/admin/users?${sp.toString()}`);
  },
  updateStatus: (id: string, status: 'active' | 'inactive' | 'suspended', reason?: string) =>
    adminApiRequest(`/admin/users/${id}/status`, { method: 'PATCH', body: { status, reason } }),
};
