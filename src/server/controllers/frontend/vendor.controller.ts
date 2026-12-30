import type { ApiReply, ApiRequest } from '../../types/http.js';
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
  getDetail: async (request: ApiRequest, reply: ApiReply) => {
    const params = request.params as { slugOrId: string };
    return sendSuccess(reply, await getVendorPublicOrOwnedDetail(params.slugOrId, request.auth));
  },

  getMine: async (request: ApiRequest, reply: ApiReply) => {
    const vendor = await getActiveVendorForUser(request.auth!);
    return sendSuccess(reply, await getVendorPublicOrOwnedDetail(vendor._id.toHexString(), request.auth));
  },

  createProfile: async (request: ApiRequest, reply: ApiReply) => {
    const body = getBody<any>(request);
    return sendCreated(reply, await createOrUpdateVendorProfile(request.auth!, body));
  },

  updateProfile: async (request: ApiRequest, reply: ApiReply) => {
    const body = getBody<any>(request);
    return sendSuccess(reply, await createOrUpdateVendorProfile(request.auth!, body, request.vendorContext));
  },

  submitVerification: async (request: ApiRequest, reply: ApiReply) => {
    const body = getBody<any>(request);
    return sendSuccess(reply, await submitVendorVerification(request.auth!, request.vendorContext!, body));
  },

  addServiceArea: async (request: ApiRequest, reply: ApiReply) => {
    const body = getBody<any>(request);
    return sendCreated(reply, await addVendorServiceArea(request.vendorContext!, body));
  },

  createService: async (request: ApiRequest, reply: ApiReply) => {
    const body = getBody<any>(request);
    return sendCreated(reply, await createVendorService(request.vendorContext!, body));
  },

  updateService: async (request: ApiRequest, reply: ApiReply) => {
    const params = request.params as { serviceId: string };
    const body = getBody<any>(request);
    return sendSuccess(reply, await updateVendorService(params.serviceId, request.vendorContext!, body));
  },

  deleteService: async (request: ApiRequest, reply: ApiReply) => {
    const params = request.params as { serviceId: string };
    return sendSuccess(reply, await deleteVendorService(params.serviceId, request.vendorContext!));
  },

  createPackage: async (request: ApiRequest, reply: ApiReply) => {
    const params = request.params as { serviceId: string };
    const body = getBody<any>(request);
    return sendCreated(reply, await createServicePackage(params.serviceId, request.vendorContext!, body));
  },

  updatePackage: async (request: ApiRequest, reply: ApiReply) => {
    const params = request.params as { packageId: string };
    const body = getBody<any>(request);
    return sendSuccess(reply, await updateServicePackage(params.packageId, request.vendorContext!, body));
  },

  deletePackage: async (request: ApiRequest, reply: ApiReply) => {
    const params = request.params as { packageId: string };
    return sendSuccess(reply, await deleteServicePackage(params.packageId, request.vendorContext!));
  },

  createPortfolio: async (request: ApiRequest, reply: ApiReply) => {
    const body = getBody<any>(request);
    return sendCreated(reply, await createVendorPortfolioItem(request.auth!, request.vendorContext!, body));
  },

  deletePortfolio: async (request: ApiRequest, reply: ApiReply) => {
    const params = request.params as { itemId: string };
    return sendSuccess(reply, await deleteVendorPortfolioItem(params.itemId, request.vendorContext!));
  },

  getCalendar: async (request: ApiRequest, reply: ApiReply) => {
    return sendSuccess(reply, await listVendorCalendar(request.vendorContext!));
  },

  updateCalendar: async (request: ApiRequest, reply: ApiReply) => {
    const body = getBody<any>(request);
    return sendSuccess(reply, await updateCalendarSlot(request.vendorContext!, body));
  },
};
