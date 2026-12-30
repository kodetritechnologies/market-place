import { adminApiRequest } from '@/lib/admin/api';
import { adminSessionStore } from '@/store/adminSession.store';

export interface AdminUserPayload {
  id: string;
  full_name: string;
  email: string;
  mobile: string;
  platform_role: string;
  permissions: string[];
}

export const adminAuthService = {
  async login(identifier: string, password: string) {
    const data = await adminApiRequest<{ access_token: string; refresh_token: string; user: AdminUserPayload }>(
      '/admin/auth/login',
      { method: 'POST', body: { identifier, password } }
    );
    adminSessionStore.setTokens(data.access_token, data.refresh_token);
    return data;
  },

  async requestOtp(identifier: string) {
    return adminApiRequest<{ sent: boolean; debug_otp?: string }>('/admin/auth/otp/request', {
      method: 'POST',
      body: { identifier },
    });
  },

  async verifyOtp(identifier: string, code: string) {
    const data = await adminApiRequest<{ access_token: string; refresh_token: string; user: AdminUserPayload }>(
      '/admin/auth/otp/verify',
      { method: 'POST', body: { identifier, code } }
    );
    adminSessionStore.setTokens(data.access_token, data.refresh_token);
    return data;
  },

  me: () => adminApiRequest<AdminUserPayload>('/admin/auth/me'),

  async logout() {
    const refresh_token = adminSessionStore.getRefreshToken();
    await adminApiRequest('/admin/auth/logout', { method: 'POST', body: { refresh_token } }).catch(() => null);
    adminSessionStore.clear();
  },
};
