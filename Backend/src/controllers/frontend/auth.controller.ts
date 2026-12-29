import type { FastifyReply, FastifyRequest } from 'fastify';
import { AppError } from '../../constants/messages.js';
import { clearAuthCookies, setAuthCookies } from '../../helpers/cookie.helper.js';
import { sendCreated, sendSuccess } from '../../helpers/response.helper.js';
import { getBody } from '../../middlewares/validation.middleware.js';
import {
  getCurrentUserProfile,
  loginUser,
  logoutAuthSession,
  refreshAuthSession,
  registerUser,
  requestOtpCode,
  switchActiveOrganization,
  verifyOtpCode,
} from '../../services/frontend/auth.service.js';

export const FrontendAuthController = {
  register: async (request: FastifyRequest, reply: FastifyReply) => {
    const body = getBody<any>(request);
    const result = await registerUser({
      ...body,
      userAgent: request.headers['user-agent'],
      ipAddress: request.ip,
    });
    setAuthCookies(reply, result.access_token, result.refresh_token);
    return sendCreated(reply, result);
  },

  login: async (request: FastifyRequest, reply: FastifyReply) => {
    const body = getBody<{ identifier: string; password: string }>(request);
    const result = await loginUser({
      identifier: body.identifier,
      password: body.password,
      userAgent: request.headers['user-agent'],
      ipAddress: request.ip,
    });
    setAuthCookies(reply, result.access_token, result.refresh_token);
    return sendSuccess(reply, result);
  },

  requestOtp: async (request: FastifyRequest, reply: FastifyReply) => {
    const body = getBody<{ target: string; channel: 'mobile' | 'email'; purpose: 'register' | 'login' | 'verify_contact' }>(request);
    const result = await requestOtpCode({ ...body, userId: request.auth?.userId });
    return sendSuccess(reply, result);
  },

  verifyOtp: async (request: FastifyRequest, reply: FastifyReply) => {
    const body = getBody<{ target: string; purpose: 'register' | 'login' | 'verify_contact'; code: string }>(request);
    const result: any = await verifyOtpCode({
      ...body,
      userAgent: request.headers['user-agent'],
      ipAddress: request.ip,
    });
    if (result.access_token && result.refresh_token) {
      setAuthCookies(reply, result.access_token, result.refresh_token);
    }
    return sendSuccess(reply, result);
  },

  refresh: async (request: FastifyRequest, reply: FastifyReply) => {
    const body = getBody<{ refresh_token?: string }>(request);
    const cookies = request.cookies as Record<string, string> | undefined;
    const raw = body.refresh_token ?? cookies?.sarthak_refresh_token;
    if (!raw) throw AppError.unauthorized('Refresh token missing');
    const result = await refreshAuthSession(raw, request.ip);
    setAuthCookies(reply, result.access_token, result.refresh_token);
    return sendSuccess(reply, result);
  },

  logout: async (request: FastifyRequest, reply: FastifyReply) => {
    const body = (request.body as { refresh_token?: string } | undefined) ?? {};
    const cookies = request.cookies as Record<string, string> | undefined;
    const result = await logoutAuthSession(request.auth, body.refresh_token ?? cookies?.sarthak_refresh_token);
    clearAuthCookies(reply);
    return sendSuccess(reply, result);
  },

  me: async (request: FastifyRequest, reply: FastifyReply) => {
    return sendSuccess(reply, await getCurrentUserProfile(request.auth!));
  },

  switchContext: async (request: FastifyRequest, reply: FastifyReply) => {
    const body = getBody<{ organization_id: string | null }>(request);
    const result = await switchActiveOrganization(request.auth!, body.organization_id);
    setAuthCookies(reply, result.access_token, result.refresh_token);
    return sendSuccess(reply, result);
  },
};
