import type { FastifyReply, FastifyRequest } from 'fastify';
import { sendCreated, sendSuccess } from '../../helpers/response.helper.js';
import { getBody } from '../../middlewares/validation.middleware.js';
import { getActiveVendorForUser } from '../../middlewares/policy.middleware.js';
import {
  addVendorServiceArea,
  createOrUpdateVendorProfile,
  createServicePackage,
  createVendorPortfolioItem,
  createVendorService,
  deleteServicePackage,
  deleteVendorPortfolioItem,
  deleteVendorService,
  getVendorPublicOrOwnedDetail,
  listVendorCalendar,
  submitVendorVerification,
  updateCalendarSlot,
  updateServicePackage,
  updateVendorService,
} from '../../services/frontend/vendor.service.js';

export const FrontendVendorController = {
  getDetail: async (request: FastifyRequest, reply: FastifyReply) => {
    const params = request.params as { slugOrId: string };
    return sendSuccess(reply, await getVendorPublicOrOwnedDetail(params.slugOrId, request.auth));
  },

  getMine: async (request: FastifyRequest, reply: FastifyReply) => {
    const vendor = await getActiveVendorForUser(request.auth!);
    return sendSuccess(reply, await getVendorPublicOrOwnedDetail(vendor._id.toHexString(), request.auth));
  },

  createProfile: async (request: FastifyRequest, reply: FastifyReply) => {
    const body = getBody<any>(request);
    return sendCreated(reply, await createOrUpdateVendorProfile(request.auth!, body));
  },

  updateProfile: async (request: FastifyRequest, reply: FastifyReply) => {
    const body = getBody<any>(request);
    return sendSuccess(reply, await createOrUpdateVendorProfile(request.auth!, body, request.vendorContext));
  },

  submitVerification: async (request: FastifyRequest, reply: FastifyReply) => {
    const body = getBody<any>(request);
    return sendSuccess(reply, await submitVendorVerification(request.auth!, request.vendorContext!, body));
  },

  addServiceArea: async (request: FastifyRequest, reply: FastifyReply) => {
    const body = getBody<any>(request);
    return sendCreated(reply, await addVendorServiceArea(request.vendorContext!, body));
  },

  createService: async (request: FastifyRequest, reply: FastifyReply) => {
    const body = getBody<any>(request);
    return sendCreated(reply, await createVendorService(request.vendorContext!, body));
  },

  updateService: async (request: FastifyRequest, reply: FastifyReply) => {
    const params = request.params as { serviceId: string };
    const body = getBody<any>(request);
    return sendSuccess(reply, await updateVendorService(params.serviceId, request.vendorContext!, body));
  },

  deleteService: async (request: FastifyRequest, reply: FastifyReply) => {
    const params = request.params as { serviceId: string };
    return sendSuccess(reply, await deleteVendorService(params.serviceId, request.vendorContext!));
  },

  createPackage: async (request: FastifyRequest, reply: FastifyReply) => {
    const params = request.params as { serviceId: string };
    const body = getBody<any>(request);
    return sendCreated(reply, await createServicePackage(params.serviceId, request.vendorContext!, body));
  },

  updatePackage: async (request: FastifyRequest, reply: FastifyReply) => {
    const params = request.params as { packageId: string };
    const body = getBody<any>(request);
    return sendSuccess(reply, await updateServicePackage(params.packageId, request.vendorContext!, body));
  },

  deletePackage: async (request: FastifyRequest, reply: FastifyReply) => {
    const params = request.params as { packageId: string };
    return sendSuccess(reply, await deleteServicePackage(params.packageId, request.vendorContext!));
  },

  createPortfolio: async (request: FastifyRequest, reply: FastifyReply) => {
    const body = getBody<any>(request);
    return sendCreated(reply, await createVendorPortfolioItem(request.auth!, request.vendorContext!, body));
  },

  deletePortfolio: async (request: FastifyRequest, reply: FastifyReply) => {
    const params = request.params as { itemId: string };
    return sendSuccess(reply, await deleteVendorPortfolioItem(params.itemId, request.vendorContext!));
  },

  getCalendar: async (request: FastifyRequest, reply: FastifyReply) => {
    return sendSuccess(reply, await listVendorCalendar(request.vendorContext!));
  },

  updateCalendar: async (request: FastifyRequest, reply: FastifyReply) => {
    const body = getBody<any>(request);
    return sendSuccess(reply, await updateCalendarSlot(request.vendorContext!, body));
  },
};
