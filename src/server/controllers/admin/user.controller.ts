import type { ApiReply, ApiRequest } from '../../types/http.js';
import { sendSuccess } from '../../helpers/response.helper.js';
import { getBody, getQuery } from '../../middlewares/validation.middleware.js';
import { listAdminUsers, updateAdminUserStatus } from '../../services/admin/user.service.js';

export const AdminUserController = {
  listUsers: async (request: ApiRequest, reply: ApiReply) => {
    const query = getQuery<{ page?: number; limit?: number; q?: string; status?: string; platform_role?: string }>(request);
    const result = await listAdminUsers(query);
    return sendSuccess(reply, result);
  },

  updateStatus: async (request: ApiRequest, reply: ApiReply) => {
    const params = request.params as { id: string };
    const body = getBody<{ status: 'active' | 'inactive' | 'suspended'; reason?: string }>(request);
    const result = await updateAdminUserStatus(request.auth!, params.id, body, request.ip);
    return sendSuccess(reply, result);
  },
};
