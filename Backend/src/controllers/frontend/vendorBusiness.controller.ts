import type { FastifyReply, FastifyRequest } from 'fastify';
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
  dashboard: async (request: FastifyRequest, reply: FastifyReply) => {
    return sendSuccess(reply, await getVendorBusinessDashboard(request.vendorContext!));
  },

  earnings: async (request: FastifyRequest, reply: FastifyReply) => {
    return sendSuccess(reply, await getVendorEarningsLedger(request.vendorContext!));
  },

  listCustomers: async (request: FastifyRequest, reply: FastifyReply) => {
    return sendSuccess(reply, await listVendorCustomers(request.vendorContext!));
  },

  createCustomer: async (request: FastifyRequest, reply: FastifyReply) => {
    const body = getBody<any>(request);
    return sendCreated(reply, await upsertVendorCustomer(request.vendorContext!, body));
  },

  listResources: async (request: FastifyRequest, reply: FastifyReply) => {
    return sendSuccess(reply, await listVendorResources(request.vendorContext!));
  },

  createResource: async (request: FastifyRequest, reply: FastifyReply) => {
    const body = getBody<any>(request);
    return sendCreated(reply, await createVendorResource(request.vendorContext!, body));
  },

  listStaffAndTasks: async (request: FastifyRequest, reply: FastifyReply) => {
    return sendSuccess(reply, await listStaffAssignmentsAndTasks(request.vendorContext!, request.auth!));
  },

  assignStaff: async (request: FastifyRequest, reply: FastifyReply) => {
    const body = getBody<any>(request);
    return sendCreated(reply, await assignStaffToBooking(request.auth!, request.vendorContext!, body));
  },

  createTask: async (request: FastifyRequest, reply: FastifyReply) => {
    const body = getBody<any>(request);
    return sendCreated(reply, await createVendorBookingTask(request.vendorContext!, body));
  },

  updateTaskStatus: async (request: FastifyRequest, reply: FastifyReply) => {
    const params = request.params as { taskId: string };
    const body = getBody<{ status: 'pending' | 'in_progress' | 'completed' }>(request);
    return sendSuccess(reply, await updateVendorBookingTaskStatus(request.vendorContext!, params.taskId, body.status));
  },

  listPlans: async (_request: FastifyRequest, reply: FastifyReply) => {
    return sendSuccess(reply, await listSubscriptionPlans());
  },

  activateSubscription: async (request: FastifyRequest, reply: FastifyReply) => {
    const body = getBody<{ plan_code: string; billing_period?: 'monthly' | 'annual' }>(request);
    return sendCreated(reply, await activateVendorSubscription(request.vendorContext!, body));
  },
};
