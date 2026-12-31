import type { ApiReply, ApiRequest } from '../../types/http.js';
import { sendSuccess } from '../../helpers/response.helper.js';
import { getQuery } from '../../middlewares/validation.middleware.js';
import {
  getCategoryTree,
  getPublicNavigation,
  listPublicCms,
  listPublicLocations,
  searchApprovedVendors,
} from '../../services/frontend/search.service.js';

export const FrontendSearchController = {
  categories: async (_request: ApiRequest, reply: ApiReply) => {
    return sendSuccess(reply, await getCategoryTree());
  },

  locations: async (_request: ApiRequest, reply: ApiReply) => {
    return sendSuccess(reply, await listPublicLocations());
  },

  searchVendors: async (request: ApiRequest, reply: ApiReply) => {
    const query = getQuery<any>(request);
    return sendSuccess(reply, await searchApprovedVendors(query));
  },

  cms: async (request: ApiRequest, reply: ApiReply) => {
    const q = request.query as { category?: string };
    return sendSuccess(reply, await listPublicCms(q.category));
  },

  navigation: async (request: ApiRequest, reply: ApiReply) => {
    const q = request.query as { slug?: string };
    return sendSuccess(reply, await getPublicNavigation(q?.slug));
  },
};
