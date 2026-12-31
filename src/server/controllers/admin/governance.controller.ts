import type { ApiReply, ApiRequest } from '../../types/http.js';
import { sendSuccess } from '../../helpers/response.helper.js';
import { getBody, getQuery } from '../../middlewares/validation.middleware.js';
import {
  broadcastAdminNotification,
  getAdminNavigation,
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
  saveAdminNavigation,
  updateAdminDispute,
  updateAdminSetting,
  updateAdminSupportTicket,
  upsertAdminCms,
} from '../../services/admin/governance.service.js';

export const AdminGovernanceController = {
  listReviews: async (request: ApiRequest, reply: ApiReply) => {
    const q = getQuery<{ page?: number; limit?: number; status?: string }>(request);
    return sendSuccess(reply, await listAdminReviews(q));
  },

  moderateReview: async (request: ApiRequest, reply: ApiReply) => {
    const params = request.params as { id: string };
    const body = getBody<any>(request);
    return sendSuccess(reply, await moderateAdminReview(request.auth!, params.id, body));
  },

  listPortfolio: async (request: ApiRequest, reply: ApiReply) => {
    const q = getQuery<{ page?: number; limit?: number; status?: string }>(request);
    return sendSuccess(reply, await listAdminPortfolio(q));
  },

  moderatePortfolio: async (request: ApiRequest, reply: ApiReply) => {
    const params = request.params as { id: string };
    const body = getBody<any>(request);
    return sendSuccess(reply, await moderateAdminPortfolio(request.auth!, params.id, body));
  },

  listDisputes: async (request: ApiRequest, reply: ApiReply) => {
    const q = getQuery<{ page?: number; limit?: number; status?: string }>(request);
    return sendSuccess(reply, await listAdminDisputes(q));
  },

  updateDispute: async (request: ApiRequest, reply: ApiReply) => {
    const params = request.params as { id: string };
    const body = getBody<any>(request);
    return sendSuccess(reply, await updateAdminDispute(request.auth!, params.id, body));
  },

  listTickets: async (request: ApiRequest, reply: ApiReply) => {
    const q = getQuery<{ page?: number; limit?: number; status?: string }>(request);
    return sendSuccess(reply, await listAdminSupportTickets(q));
  },

  updateTicket: async (request: ApiRequest, reply: ApiReply) => {
    const params = request.params as { id: string };
    const body = getBody<any>(request);
    return sendSuccess(reply, await updateAdminSupportTicket(request.auth!, params.id, body));
  },

  listCms: async (_request: ApiRequest, reply: ApiReply) => {
    return sendSuccess(reply, await listAdminCms());
  },

  upsertCms: async (request: ApiRequest, reply: ApiReply) => {
    const body = getBody<any>(request);
    return sendSuccess(reply, await upsertAdminCms(request.auth!, body));
  },

  broadcast: async (request: ApiRequest, reply: ApiReply) => {
    const body = getBody<any>(request);
    return sendSuccess(reply, await broadcastAdminNotification(request.auth!, body));
  },

  listAuditLogs: async (request: ApiRequest, reply: ApiReply) => {
    const q = getQuery<{ page?: number; limit?: number }>(request);
    return sendSuccess(reply, await listAdminAuditLogs(q));
  },

  listRoles: async (_request: ApiRequest, reply: ApiReply) => {
    return sendSuccess(reply, await listAdminRoles());
  },

  listSettings: async (_request: ApiRequest, reply: ApiReply) => {
    return sendSuccess(reply, await listAdminSettings());
  },

  updateSetting: async (request: ApiRequest, reply: ApiReply) => {
    const body = getBody<any>(request);
    return sendSuccess(reply, await updateAdminSetting(request.auth!, body));
  },

  getNavigation: async (_request: ApiRequest, reply: ApiReply) => {
    return sendSuccess(reply, await getAdminNavigation());
  },

  saveNavigation: async (request: ApiRequest, reply: ApiReply) => {
    const body = getBody<any>(request);
    return sendSuccess(reply, await saveAdminNavigation(request.auth!, body));
  },
};
