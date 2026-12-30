import type { ApiReply, ApiRequest } from '../../types/http.js';
import { sendCreated, sendSuccess } from '../../helpers/response.helper.js';
import { getBody } from '../../middlewares/validation.middleware.js';
import {
  activateVendorSubscription,
  assignStaffToBooking,
  createVendorBookingTask,
  createVendorResource,
  getVendorBusinessDashboard,
  getVendorEarningsLedger,
  listStaffAssignmentsAndTasks,
  listSubscriptionPlans,
  listVendorCustomers,
  listVendorResources,
  updateVendorBookingTaskStatus,
  upsertVendorCustomer,
} from '../../services/frontend/vendorBusiness.service.js';

export const FrontendVendorBusinessController = {
  dashboard: async (request: ApiRequest, reply: ApiReply) => {
    return sendSuccess(reply, await getVendorBusinessDashboard(request.vendorContext!));
  },

  earnings: async (request: ApiRequest, reply: ApiReply) => {
    return sendSuccess(reply, await getVendorEarningsLedger(request.vendorContext!));
  },

  listCustomers: async (request: ApiRequest, reply: ApiReply) => {
    return sendSuccess(reply, await listVendorCustomers(request.vendorContext!));
  },

  createCustomer: async (request: ApiRequest, reply: ApiReply) => {
    const body = getBody<any>(request);
    return sendCreated(reply, await upsertVendorCustomer(request.vendorContext!, body));
  },

  listResources: async (request: ApiRequest, reply: ApiReply) => {
    return sendSuccess(reply, await listVendorResources(request.vendorContext!));
  },

  createResource: async (request: ApiRequest, reply: ApiReply) => {
    const body = getBody<any>(request);
    return sendCreated(reply, await createVendorResource(request.vendorContext!, body));
  },

  listStaffAndTasks: async (request: ApiRequest, reply: ApiReply) => {
    return sendSuccess(reply, await listStaffAssignmentsAndTasks(request.vendorContext!, request.auth!));
  },

  assignStaff: async (request: ApiRequest, reply: ApiReply) => {
    const body = getBody<any>(request);
    return sendCreated(reply, await assignStaffToBooking(request.auth!, request.vendorContext!, body));
  },

  createTask: async (request: ApiRequest, reply: ApiReply) => {
    const body = getBody<any>(request);
    return sendCreated(reply, await createVendorBookingTask(request.vendorContext!, body));
  },

  updateTaskStatus: async (request: ApiRequest, reply: ApiReply) => {
    const params = request.params as { taskId: string };
    const body = getBody<{ status: 'pending' | 'in_progress' | 'completed' }>(request);
    return sendSuccess(reply, await updateVendorBookingTaskStatus(request.vendorContext!, params.taskId, body.status));
  },

  listPlans: async (_request: ApiRequest, reply: ApiReply) => {
    return sendSuccess(reply, await listSubscriptionPlans());
  },

  activateSubscription: async (request: ApiRequest, reply: ApiReply) => {
    const body = getBody<{ plan_code: string; billing_period?: 'monthly' | 'annual' }>(request);
    return sendCreated(reply, await activateVendorSubscription(request.vendorContext!, body));
  },
};
