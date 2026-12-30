import { apiRequest } from '@/lib/api';
import { sessionStore } from '@/store/session.store';

export interface UserSessionPayload {
  id: string;
  full_name: string;
  email: string;
  mobile: string;
  platform_role: string;
  active_organization_id: string | null;
  active_org_role: string | null;
  permissions: string[];
  organizations: Array<{
    organization_id: string;
    name: string;
    organization_type: string;
    role_name: string;
  }>;
  customer_profile?: any;
  vendor_profile?: any;
}

export const authService = {
  async login(identifier: string, password: string) {
    const data = await apiRequest<{ access_token: string; refresh_token: string; user: UserSessionPayload }>(
      '/auth/login',
      { method: 'POST', body: { identifier, password } }
    );
    sessionStore.setTokens(data.access_token, data.refresh_token);
    return data;
  },

  async register(payload: {
    full_name: string;
    email: string;
    mobile: string;
    password?: string;
    account_type: 'customer_individual' | 'customer_business' | 'individual_vendor' | 'vendor_company';
    organization_name?: string;
    city_name?: string;
    gstin?: string;
    marketing_whatsapp?: boolean;
  }) {
    const data = await apiRequest<{ access_token: string; refresh_token: string; user: UserSessionPayload }>(
      '/auth/register',
      { method: 'POST', body: payload }
    );
    sessionStore.setTokens(data.access_token, data.refresh_token);
    return data;
  },

  async requestOtp(target: string, channel: 'mobile' | 'email', purpose: 'register' | 'login' | 'verify_contact') {
    return apiRequest<{ sent: boolean; debug_otp?: string }>('/auth/otp/request', {
      method: 'POST',
      body: { target, channel, purpose },
    });
  },

  async verifyOtp(target: string, purpose: 'register' | 'login' | 'verify_contact', code: string) {
    const data = await apiRequest<{
      access_token?: string;
      refresh_token?: string;
      user?: UserSessionPayload;
      verified?: boolean;
    }>('/auth/otp/verify', { method: 'POST', body: { target, purpose, code } });
    if (data.access_token) {
      sessionStore.setTokens(data.access_token, data.refresh_token);
    }
    return data;
  },

  async me() {
    return apiRequest<UserSessionPayload>('/auth/me');
  },

  async switchContext(organization_id: string | null) {
    const data = await apiRequest<{ access_token: string; refresh_token: string; user: UserSessionPayload }>(
      '/auth/switch-context',
      { method: 'POST', body: { organization_id } }
    );
    sessionStore.setTokens(data.access_token, data.refresh_token);
    return data;
  },

  async logout() {
    const refresh_token = sessionStore.getRefreshToken();
    await apiRequest('/auth/logout', { method: 'POST', body: { refresh_token } }).catch(() => null);
    sessionStore.clear();
  },
};
