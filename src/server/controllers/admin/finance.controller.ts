import type { ApiReply, ApiRequest } from '../../types/http.js';
import { sendCreated, sendSuccess } from '../../helpers/response.helper.js';
import { getBody, getQuery } from '../../middlewares/validation.middleware.js';
import {
  listAdminBookings,
  listAdminCommissions,
  listAdminEvents,
  listAdminPayments,
  listAdminPayouts,
  listAdminQuotations,
  listAdminSubscriptions,
  processAdminVendorPayout,
  upsertSubscriptionPlan,
} from '../../services/admin/finance.service.js';

export const AdminFinanceController = {
  listEvents: async (request: ApiRequest, reply: ApiReply) => {
    const q = getQuery<{ page?: number; limit?: number; status?: string }>(request);
    return sendSuccess(reply, await listAdminEvents(q));
  },

  listBookings: async (request: ApiRequest, reply: ApiReply) => {
    const q = getQuery<{ page?: number; limit?: number; status?: string }>(request);
    return sendSuccess(reply, await listAdminBookings(q));
  },

  listQuotations: async (request: ApiRequest, reply: ApiReply) => {
    const q = getQuery<{ page?: number; limit?: number; status?: string }>(request);
    return sendSuccess(reply, await listAdminQuotations(q));
  },

  listPayments: async (request: ApiRequest, reply: ApiReply) => {
    const q = getQuery<{ page?: number; limit?: number; status?: string }>(request);
    return sendSuccess(reply, await listAdminPayments(q));
  },

  listCommissions: async (request: ApiRequest, reply: ApiReply) => {
    const q = getQuery<{ page?: number; limit?: number; status?: string }>(request);
    return sendSuccess(reply, await listAdminCommissions(q));
  },

  listPayouts: async (request: ApiRequest, reply: ApiReply) => {
    const q = getQuery<{ page?: number; limit?: number; status?: string }>(request);
    return sendSuccess(reply, await listAdminPayouts(q));
  },

  processPayout: async (request: ApiRequest, reply: ApiReply) => {
    const body = getBody<{ vendor_id: string; booking_ids: string[]; notes?: string }>(request);
    return sendCreated(reply, await processAdminVendorPayout(request.auth!, body));
  },

  listSubscriptions: async (_request: ApiRequest, reply: ApiReply) => {
    return sendSuccess(reply, await listAdminSubscriptions());
  },

  upsertPlan: async (request: ApiRequest, reply: ApiReply) => {
    const body = getBody<any>(request);
    return sendSuccess(reply, await upsertSubscriptionPlan(request.auth!, body));
  },
};
