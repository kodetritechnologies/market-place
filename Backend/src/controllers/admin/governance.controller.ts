import type { FastifyReply, FastifyRequest } from 'fastify';
import { sendSuccess } from '../../helpers/response.helper.js';
import { getBody, getQuery } from '../../middlewares/validation.middleware.js';
import {
  broadcastAdminNotification,
  listAdminAuditLogs,
  listAdminCms,
  listAdminDisputes,
  listAdminPortfolio,
  listAdminReviews,
  listAdminRoles,
  listAdminSettings,
  listAdminSupportTickets,
  moderateAdminPortfolio,
  moderateAdminReview,
  updateAdminDispute,
  updateAdminSetting,
  updateAdminSupportTicket,
  upsertAdminCms,
} from '../../services/admin/governance.service.js';

export const AdminGovernanceController = {
  listReviews: async (request: FastifyRequest, reply: FastifyReply) => {
    const q = getQuery<{ page?: number; limit?: number; status?: string }>(request);
    return sendSuccess(reply, await listAdminReviews(q));
  },

  moderateReview: async (request: FastifyRequest, reply: FastifyReply) => {
    const params = request.params as { id: string };
    const body = getBody<any>(request);
    return sendSuccess(reply, await moderateAdminReview(request.auth!, params.id, body));
  },

  listPortfolio: async (request: FastifyRequest, reply: FastifyReply) => {
    const q = getQuery<{ page?: number; limit?: number; status?: string }>(request);
    return sendSuccess(reply, await listAdminPortfolio(q));
  },

  moderatePortfolio: async (request: FastifyRequest, reply: FastifyReply) => {
    const params = request.params as { id: string };
    const body = getBody<any>(request);
    return sendSuccess(reply, await moderateAdminPortfolio(request.auth!, params.id, body));
  },

  listDisputes: async (request: FastifyRequest, reply: FastifyReply) => {
    const q = getQuery<{ page?: number; limit?: number; status?: string }>(request);
    return sendSuccess(reply, await listAdminDisputes(q));
  },

  updateDispute: async (request: FastifyRequest, reply: FastifyReply) => {
    const params = request.params as { id: string };
    const body = getBody<any>(request);
    return sendSuccess(reply, await updateAdminDispute(request.auth!, params.id, body));
  },

  listTickets: async (request: FastifyRequest, reply: FastifyReply) => {
    const q = getQuery<{ page?: number; limit?: number; status?: string }>(request);
    return sendSuccess(reply, await listAdminSupportTickets(q));
  },

  updateTicket: async (request: FastifyRequest, reply: FastifyReply) => {
    const params = request.params as { id: string };
    const body = getBody<any>(request);
    return sendSuccess(reply, await updateAdminSupportTicket(request.auth!, params.id, body));
  },

  listCms: async (_request: FastifyRequest, reply: FastifyReply) => {
    return sendSuccess(reply, await listAdminCms());
  },

  upsertCms: async (request: FastifyRequest, reply: FastifyReply) => {
    const body = getBody<any>(request);
    return sendSuccess(reply, await upsertAdminCms(request.auth!, body));
  },

  broadcast: async (request: FastifyRequest, reply: FastifyReply) => {
    const body = getBody<any>(request);
    return sendSuccess(reply, await broadcastAdminNotification(request.auth!, body));
  },

  listAuditLogs: async (request: FastifyRequest, reply: FastifyReply) => {
    const q = getQuery<{ page?: number; limit?: number }>(request);
    return sendSuccess(reply, await listAdminAuditLogs(q));
  },

  listRoles: async (_request: FastifyRequest, reply: FastifyReply) => {
    return sendSuccess(reply, await listAdminRoles());
  },

  listSettings: async (_request: FastifyRequest, reply: FastifyReply) => {
    return sendSuccess(reply, await listAdminSettings());
  },

  updateSetting: async (request: FastifyRequest, reply: FastifyReply) => {
    const body = getBody<any>(request);
    return sendSuccess(reply, await updateAdminSetting(request.auth!, body));
  },
};
