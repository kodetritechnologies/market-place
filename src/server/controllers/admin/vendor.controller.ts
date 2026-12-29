import type { FastifyReply, FastifyRequest } from 'fastify';
import { sendSuccess } from '../../helpers/response.helper.js';
import { getBody, getQuery } from '../../middlewares/validation.middleware.js';
import {
  listAdminVendors,
  toggleVendorFeatured,
  transitionVendorVerification,
} from '../../services/admin/vendor.service.js';

export const AdminVendorController = {
  listVendors: async (request: FastifyRequest, reply: FastifyReply) => {
    const query = getQuery<{ page?: number; limit?: number; q?: string; verification_status?: string; status?: string }>(request);
    const result = await listAdminVendors(query);
    return sendSuccess(reply, result);
  },

  listPendingVendors: async (request: FastifyRequest, reply: FastifyReply) => {
    const query = getQuery<{ page?: number; limit?: number; q?: string }>(request);
    const result = await listAdminVendors({ ...query, verification_status: 'submitted' });
    return sendSuccess(reply, result);
  },

  markUnderReview: async (request: FastifyRequest, reply: FastifyReply) => {
    const params = request.params as { id: string };
    const body = getBody<{ notes?: string }>(request);
    const result = await transitionVendorVerification(
      request.auth!,
      params.id,
      { action: 'under_review', targetStatus: 'under_review', notes: body.notes },
      request.ip
    );
    return sendSuccess(reply, result);
  },

  approve: async (request: FastifyRequest, reply: FastifyReply) => {
    const params = request.params as { id: string };
    const body = getBody<{ notes?: string }>(request);
    const result = await transitionVendorVerification(
      request.auth!,
      params.id,
      { action: 'approved', targetStatus: 'approved', notes: body.notes },
      request.ip
    );
    return sendSuccess(reply, result);
  },

  reject: async (request: FastifyRequest, reply: FastifyReply) => {
    const params = request.params as { id: string };
    const body = getBody<{ notes?: string }>(request);
    const result = await transitionVendorVerification(
      request.auth!,
      params.id,
      { action: 'rejected', targetStatus: 'rejected', notes: body.notes },
      request.ip
    );
    return sendSuccess(reply, result);
  },

  requestChanges: async (request: FastifyRequest, reply: FastifyReply) => {
    const params = request.params as { id: string };
    const body = getBody<{ notes?: string }>(request);
    const result = await transitionVendorVerification(
      request.auth!,
      params.id,
      { action: 'request_changes', targetStatus: 'more_info_required', notes: body.notes },
      request.ip
    );
    return sendSuccess(reply, result);
  },

  suspend: async (request: FastifyRequest, reply: FastifyReply) => {
    const params = request.params as { id: string };
    const body = getBody<{ notes?: string }>(request);
    const result = await transitionVendorVerification(
      request.auth!,
      params.id,
      { action: 'suspended', targetStatus: 'suspended', notes: body.notes },
      request.ip
    );
    return sendSuccess(reply, result);
  },

  toggleFeatured: async (request: FastifyRequest, reply: FastifyReply) => {
    const params = request.params as { id: string };
    const body = getBody<{ is_featured: boolean; featured_days?: number }>(request);
    const result = await toggleVendorFeatured(request.auth!, params.id, body, request.ip);
    return sendSuccess(reply, result);
  },
};
