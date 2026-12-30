import type { ApiReply } from '../types/http.js';
import { env } from '../config/env.js';

export function setAuthCookies(reply: ApiReply, accessToken: string, refreshToken: string) {
  const isProd = env.NODE_ENV === 'production';
  reply.setCookie('AAYOJAN_access_token', accessToken, {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    secure: isProd,
    maxAge: env.JWT_ACCESS_TTL_SECONDS,
  });
  reply.setCookie('AAYOJAN_refresh_token', refreshToken, {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    secure: isProd,
    maxAge: env.JWT_REFRESH_TTL_DAYS * 86400,
  });
}

export function clearAuthCookies(reply: ApiReply) {
  reply.clearCookie('AAYOJAN_access_token', { path: '/' });
  reply.clearCookie('AAYOJAN_refresh_token', { path: '/' });
}
