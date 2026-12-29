import type { FastifyReply, FastifyRequest } from 'fastify';
import { sendSuccess } from '../../helpers/response.helper.js';
import { getQuery } from '../../middlewares/validation.middleware.js';
import {
  getCategoryTree,
  listPublicCms,
  listPublicLocations,
  searchApprovedVendors,
} from '../../services/frontend/search.service.js';

export const FrontendSearchController = {
  categories: async (_request: FastifyRequest, reply: FastifyReply) => {
    return sendSuccess(reply, await getCategoryTree());
  },

  locations: async (_request: FastifyRequest, reply: FastifyReply) => {
    return sendSuccess(reply, await listPublicLocations());
  },

  searchVendors: async (request: FastifyRequest, reply: FastifyReply) => {
    const query = getQuery<any>(request);
    return sendSuccess(reply, await searchApprovedVendors(query));
  },

  cms: async (request: FastifyRequest, reply: FastifyReply) => {
    const q = request.query as { category?: string };
    return sendSuccess(reply, await listPublicCms(q.category));
  },
};
