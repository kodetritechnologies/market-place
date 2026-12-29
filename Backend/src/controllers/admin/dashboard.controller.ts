import type { FastifyReply, FastifyRequest } from 'fastify';
import { sendSuccess } from '../../helpers/response.helper.js';
import { getAdminDashboardStats, getAdminReports } from '../../services/admin/dashboard.service.js';

export const AdminDashboardController = {
  getDashboard: async (_request: FastifyRequest, reply: FastifyReply) => {
    const result = await getAdminDashboardStats();
    return sendSuccess(reply, result);
  },

  getReports: async (_request: FastifyRequest, reply: FastifyReply) => {
    const result = await getAdminReports();
    return sendSuccess(reply, result);
  },
};
