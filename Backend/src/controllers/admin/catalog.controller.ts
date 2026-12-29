import type { FastifyReply, FastifyRequest } from 'fastify';
import { sendCreated, sendSuccess } from '../../helpers/response.helper.js';
import { getBody, getQuery } from '../../middlewares/validation.middleware.js';
import {
  createAdminCategory,
  createAdminLocation,
  listAdminCategories,
  listAdminLocations,
  listAdminServices,
  updateAdminCategory,
  updateAdminLocation,
  updateAdminServiceStatus,
} from '../../services/admin/catalog.service.js';

export const AdminCatalogController = {
  listCategories: async (request: FastifyRequest, reply: FastifyReply) => {
    const q = getQuery<{ page?: number; limit?: number; q?: string }>(request);
    return sendSuccess(reply, await listAdminCategories(q));
  },

  createCategory: async (request: FastifyRequest, reply: FastifyReply) => {
    const body = getBody<any>(request);
    return sendCreated(reply, await createAdminCategory(request.auth!, body));
  },

  updateCategory: async (request: FastifyRequest, reply: FastifyReply) => {
    const params = request.params as { id: string };
    const body = getBody<any>(request);
    return sendSuccess(reply, await updateAdminCategory(request.auth!, params.id, body));
  },

  listLocations: async (request: FastifyRequest, reply: FastifyReply) => {
    const q = getQuery<{ page?: number; limit?: number; q?: string }>(request);
    return sendSuccess(reply, await listAdminLocations(q));
  },

  createLocation: async (request: FastifyRequest, reply: FastifyReply) => {
    const body = getBody<any>(request);
    return sendCreated(reply, await createAdminLocation(request.auth!, body));
  },

  updateLocation: async (request: FastifyRequest, reply: FastifyReply) => {
    const params = request.params as { id: string };
    const body = getBody<any>(request);
    return sendSuccess(reply, await updateAdminLocation(request.auth!, params.id, body));
  },

  listServices: async (request: FastifyRequest, reply: FastifyReply) => {
    const q = getQuery<{ page?: number; limit?: number; q?: string }>(request);
    return sendSuccess(reply, await listAdminServices(q));
  },

  updateServiceStatus: async (request: FastifyRequest, reply: FastifyReply) => {
    const params = request.params as { id: string };
    const body = request.body as { status: 'active' | 'inactive' | 'archived' };
    return sendSuccess(reply, await updateAdminServiceStatus(request.auth!, params.id, body.status));
  },
};
