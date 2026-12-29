import type { FastifyReply, FastifyRequest } from 'fastify';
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
  listConversations: async (request: FastifyRequest, reply: FastifyReply) => {
    return sendSuccess(reply, await listUserConversations(request.auth!));
  },

  createConversation: async (request: FastifyRequest, reply: FastifyReply) => {
    const body = getBody<any>(request);
    return sendCreated(reply, await createOrFindConversation(request.auth!, body));
  },

  listMessages: async (request: FastifyRequest, reply: FastifyReply) => {
    return sendSuccess(reply, await listConversationMessages(request.conversationContext!));
  },

  sendMessage: async (request: FastifyRequest, reply: FastifyReply) => {
    const body = getBody<any>(request);
    return sendCreated(reply, await sendConversationMessage(request.auth!, request.conversationContext!, body));
  },

  createReview: async (request: FastifyRequest, reply: FastifyReply) => {
    const body = getBody<any>(request);
    return sendCreated(reply, await createVerifiedReview(request.auth!, body));
  },

  respondReview: async (request: FastifyRequest, reply: FastifyReply) => {
    const params = request.params as { id: string };
    const body = getBody<{ vendor_response: string }>(request);
    return sendSuccess(reply, await respondToReview(request.auth!, params.id, body.vendor_response));
  },

  reportReview: async (request: FastifyRequest, reply: FastifyReply) => {
    const params = request.params as { id: string };
    const body = getBody<{ reported_reason: string }>(request);
    return sendSuccess(reply, await reportReview(params.id, body.reported_reason));
  },

  createDispute: async (request: FastifyRequest, reply: FastifyReply) => {
    const body = getBody<any>(request);
    return sendCreated(reply, await createBookingDispute(request.auth!, body));
  },

  createSupportTicket: async (request: FastifyRequest, reply: FastifyReply) => {
    const body = getBody<any>(request);
    return sendCreated(reply, await createSupportTicket(request.auth, body));
  },

  listSupportTickets: async (request: FastifyRequest, reply: FastifyReply) => {
    return sendSuccess(reply, await listUserSupportTickets(request.auth!));
  },
};
