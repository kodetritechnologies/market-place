import type { FastifyReply } from 'fastify';
import { env } from '../config/env.js';

export function setAuthCookies(reply: FastifyReply, accessToken: string, refreshToken: string) {
  const isProd = env.NODE_ENV === 'production';
  reply.setCookie('sarthak_access_token', accessToken, {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    secure: isProd,
    maxAge: env.JWT_ACCESS_TTL_SECONDS,
  });
  reply.setCookie('sarthak_refresh_token', refreshToken, {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    secure: isProd,
    maxAge: env.JWT_REFRESH_TTL_DAYS * 86400,
  });
}

export function clearAuthCookies(reply: FastifyReply) {
  reply.clearCookie('sarthak_access_token', { path: '/' });
  reply.clearCookie('sarthak_refresh_token', { path: '/' });
}
