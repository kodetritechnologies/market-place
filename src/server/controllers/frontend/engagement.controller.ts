import type { ApiReply, ApiRequest } from '../../types/http.js';
import { sendCreated, sendSuccess } from '../../helpers/response.helper.js';
import { getBody } from '../../middlewares/validation.middleware.js';
import {
  createBookingDispute,
  createOrFindConversation,
  createSupportTicket,
  createVerifiedReview,
  listConversationMessages,
  listUserConversations,
  listUserSupportTickets,
  reportReview,
  respondToReview,
  sendConversationMessage,
} from '../../services/frontend/engagement.service.js';

export const FrontendEngagementController = {
  listConversations: async (request: ApiRequest, reply: ApiReply) => {
    return sendSuccess(reply, await listUserConversations(request.auth!));
  },

  createConversation: async (request: ApiRequest, reply: ApiReply) => {
    const body = getBody<any>(request);
    return sendCreated(reply, await createOrFindConversation(request.auth!, body));
  },

  listMessages: async (request: ApiRequest, reply: ApiReply) => {
    return sendSuccess(reply, await listConversationMessages(request.conversationContext!));
  },

  sendMessage: async (request: ApiRequest, reply: ApiReply) => {
    const body = getBody<any>(request);
    return sendCreated(reply, await sendConversationMessage(request.auth!, request.conversationContext!, body));
  },

  createReview: async (request: ApiRequest, reply: ApiReply) => {
    const body = getBody<any>(request);
    return sendCreated(reply, await createVerifiedReview(request.auth!, body));
  },

  respondReview: async (request: ApiRequest, reply: ApiReply) => {
    const params = request.params as { id: string };
    const body = getBody<{ vendor_response: string }>(request);
    return sendSuccess(reply, await respondToReview(request.auth!, params.id, body.vendor_response));
  },

  reportReview: async (request: ApiRequest, reply: ApiReply) => {
    const params = request.params as { id: string };
    const body = getBody<{ reported_reason: string }>(request);
    return sendSuccess(reply, await reportReview(params.id, body.reported_reason));
  },

  createDispute: async (request: ApiRequest, reply: ApiReply) => {
    const body = getBody<any>(request);
    return sendCreated(reply, await createBookingDispute(request.auth!, body));
  },

  createSupportTicket: async (request: ApiRequest, reply: ApiReply) => {
    const body = getBody<any>(request);
    return sendCreated(reply, await createSupportTicket(request.auth, body));
  },

  listSupportTickets: async (request: ApiRequest, reply: ApiReply) => {
    return sendSuccess(reply, await listUserSupportTickets(request.auth!));
  },
};
