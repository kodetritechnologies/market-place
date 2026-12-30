import type { ApiReply, ApiRequest } from '../../types/http.js';
import { sendCreated, sendSuccess } from '../../helpers/response.helper.js';
import { getBody } from '../../middlewares/validation.middleware.js';
import {
  completeSandboxTestPayment,
  handlePaymentWebhook,
  initiatePaymentOrder,
  listBookingPayments,
  requestBookingRefund,
  verifyClientPayment,
} from '../../services/frontend/payment.service.js';

export const FrontendPaymentController = {
  initiate: async (request: ApiRequest, reply: ApiReply) => {
    const body = getBody<any>(request);
    return sendCreated(reply, await initiatePaymentOrder(request.auth!, body));
  },

  verify: async (request: ApiRequest, reply: ApiReply) => {
    const body = getBody<{ gateway_order_id: string; gateway_payment_id: string; gateway_signature: string }>(request);
    return sendSuccess(reply, await verifyClientPayment(body));
  },

  sandboxConfirm: async (request: ApiRequest, reply: ApiReply) => {
    const body = request.body as { gateway_order_id: string };
    return sendSuccess(reply, await completeSandboxTestPayment(body.gateway_order_id));
  },

  webhook: async (request: ApiRequest, reply: ApiReply) => {
    const sigHeader = String(request.headers['x-razorpay-signature'] ?? '');
    const rawBody = JSON.stringify(request.body ?? {});
    return sendSuccess(reply, await handlePaymentWebhook(rawBody, sigHeader, request.body));
  },

  listByBooking: async (request: ApiRequest, reply: ApiReply) => {
    const params = request.params as { id: string };
    return sendSuccess(reply, await listBookingPayments(params.id));
  },

  createRefund: async (request: ApiRequest, reply: ApiReply) => {
    const body = getBody<{ payment_id: string; refund_amount_paise: number; reason: string }>(request);
    return sendCreated(reply, await requestBookingRefund(request.auth!, body));
  },
};
