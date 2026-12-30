import type { ApiReply, ApiRequest } from '../../types/http.js';
import { clearAuthCookies, setAuthCookies } from '../../helpers/cookie.helper.js';
import { sendSuccess } from '../../helpers/response.helper.js';
import { getBody } from '../../middlewares/validation.middleware.js';
import {
  getAdminProfile,
  loginAdmin,
  logoutAdmin,
  requestAdminOtp,
  verifyAdminOtp,
} from '../../services/admin/auth.service.js';
import type {
  AdminLoginInput,
  AdminOtpRequestInput,
  AdminOtpVerifyInput,
} from '../../validators/admin/auth.validator.js';

export const AdminAuthController = {
  login: async (request: ApiRequest, reply: ApiReply) => {
    const body = getBody<AdminLoginInput>(request);
    const result = await loginAdmin({
      identifier: body.identifier,
      password: body.password,
      userAgent: request.headers['user-agent'],
      ipAddress: request.ip,
    });
    setAuthCookies(reply, result.access_token, result.refresh_token);
    return sendSuccess(reply, result);
  },

  requestOtp: async (request: ApiRequest, reply: ApiReply) => {
    const body = getBody<AdminOtpRequestInput>(request);
    return sendSuccess(reply, await requestAdminOtp(body.identifier));
  },

  verifyOtp: async (request: ApiRequest, reply: ApiReply) => {
    const body = getBody<AdminOtpVerifyInput>(request);
    const result = await verifyAdminOtp({
      identifier: body.identifier,
      code: body.code,
      userAgent: request.headers['user-agent'],
      ipAddress: request.ip,
    });
    setAuthCookies(reply, result.access_token, result.refresh_token);
    return sendSuccess(reply, result);
  },

  me: async (request: ApiRequest, reply: ApiReply) => {
    const result = await getAdminProfile(request.auth!);
    return sendSuccess(reply, result);
  },

  logout: async (request: ApiRequest, reply: ApiReply) => {
    const body = (request.body as { refresh_token?: string } | undefined) ?? {};
    const cookies = request.cookies as Record<string, string> | undefined;
    const result = await logoutAdmin(request.auth, body.refresh_token ?? cookies?.aayojan_refresh_token);
    clearAuthCookies(reply);
    return sendSuccess(reply, result);
  },
};
