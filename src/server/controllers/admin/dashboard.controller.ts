import type { ApiReply, ApiRequest } from '../../types/http.js';
import { sendSuccess } from '../../helpers/response.helper.js';
import { getAdminDashboardStats, getAdminReports } from '../../services/admin/dashboard.service.js';

export const AdminDashboardController = {
  getDashboard: async (_request: ApiRequest, reply: ApiReply) => {
    const result = await getAdminDashboardStats();
    return sendSuccess(reply, result);
  },

  getReports: async (_request: ApiRequest, reply: ApiReply) => {
    const result = await getAdminReports();
    return sendSuccess(reply, result);
  },
};
