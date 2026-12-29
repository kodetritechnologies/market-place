import type { FastifyInstance } from 'fastify';
import { FrontendEngagementController } from '../../controllers/frontend/engagement.controller.js';
import { optionalAuth, requireAuth } from '../../middlewares/auth.middleware.js';
import { pipeline, requireConversationParticipant } from '../../middlewares/policy.middleware.js';
import { validateBody } from '../../middlewares/validation.middleware.js';
import {
  createConversationSchema,
  createDisputeSchema,
  createReviewSchema,
  createSupportTicketSchema,
  reportReviewSchema,
  reviewResponseSchema,
  sendMessageSchema,
} from '../../validators/frontend/engagement.validator.js';

export async function frontendEngagementRoutes(app: FastifyInstance) {
  app.get('/conversations', { preHandler: pipeline(requireAuth) }, FrontendEngagementController.listConversations);
  app.post(
    '/conversations',
    { preHandler: pipeline(requireAuth, validateBody(createConversationSchema)) },
    FrontendEngagementController.createConversation
  );
  app.get(
    '/conversations/:id/messages',
    { preHandler: pipeline(requireAuth, requireConversationParticipant()) },
    FrontendEngagementController.listMessages
  );
  app.post(
    '/conversations/:id/messages',
    { preHandler: pipeline(requireAuth, requireConversationParticipant(), validateBody(sendMessageSchema)) },
    FrontendEngagementController.sendMessage
  );

  app.post(
    '/reviews',
    { preHandler: pipeline(requireAuth, validateBody(createReviewSchema)) },
    FrontendEngagementController.createReview
  );
  app.post(
    '/reviews/:id/respond',
    { preHandler: pipeline(requireAuth, validateBody(reviewResponseSchema)) },
    FrontendEngagementController.respondReview
  );
  app.post(
    '/reviews/:id/report',
    { preHandler: pipeline(requireAuth, validateBody(reportReviewSchema)) },
    FrontendEngagementController.reportReview
  );

  app.post(
    '/disputes',
    { preHandler: pipeline(requireAuth, validateBody(createDisputeSchema)) },
    FrontendEngagementController.createDispute
  );

  app.post(
    '/support-tickets',
    { preHandler: pipeline(optionalAuth, validateBody(createSupportTicketSchema)) },
    FrontendEngagementController.createSupportTicket
  );
  app.get('/support-tickets', { preHandler: pipeline(requireAuth) }, FrontendEngagementController.listSupportTickets);
}
