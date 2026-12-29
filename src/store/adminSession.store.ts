const ADMIN_TOKEN_KEY = 'sarthak_admin_access_token';
const ADMIN_REFRESH_KEY = 'sarthak_admin_refresh_token';

export const adminSessionStore = {
  getAccessToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(ADMIN_TOKEN_KEY);
  },
  getRefreshToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(ADMIN_REFRESH_KEY);
  },
  setTokens(accessToken: string, refreshToken?: string | null) {
    if (typeof window === 'undefined') return;
    localStorage.setItem(ADMIN_TOKEN_KEY, accessToken);
    if (refreshToken) localStorage.setItem(ADMIN_REFRESH_KEY, refreshToken);
  },
  clear() {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(ADMIN_TOKEN_KEY);
    localStorage.removeItem(ADMIN_REFRESH_KEY);
  },
};
