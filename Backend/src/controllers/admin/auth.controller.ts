import type { FastifyReply, FastifyRequest } from 'fastify';
import { clearAuthCookies, setAuthCookies } from '../../helpers/cookie.helper.js';
import { sendSuccess } from '../../helpers/response.helper.js';
import { getBody } from '../../middlewares/validation.middleware.js';
import { getAdminProfile, loginAdmin, logoutAdmin } from '../../services/admin/auth.service.js';
import type { AdminLoginInput } from '../../validators/admin/auth.validator.js';

export const AdminAuthController = {
  login: async (request: FastifyRequest, reply: FastifyReply) => {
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

  me: async (request: FastifyRequest, reply: FastifyReply) => {
    const result = await getAdminProfile(request.auth!);
    return sendSuccess(reply, result);
  },

  logout: async (request: FastifyRequest, reply: FastifyReply) => {
    const body = (request.body as { refresh_token?: string } | undefined) ?? {};
    const cookies = request.cookies as Record<string, string> | undefined;
    const result = await logoutAdmin(request.auth, body.refresh_token ?? cookies?.sarthak_refresh_token);
    clearAuthCookies(reply);
    return sendSuccess(reply, result);
  },
};
