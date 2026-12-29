import type { FastifyInstance } from 'fastify';
import { FrontendPaymentController } from '../../controllers/frontend/payment.controller.js';
import { requireAuth } from '../../middlewares/auth.middleware.js';
import { pipeline, requireBookingAccess } from '../../middlewares/policy.middleware.js';
import { validateBody } from '../../middlewares/validation.middleware.js';
import {
  createRefundSchema,
  initiatePaymentSchema,
  verifyPaymentSchema,
} from '../../validators/frontend/booking.validator.js';

export async function frontendPaymentRoutes(app: FastifyInstance) {
  app.post(
    '/payments/initiate',
    { preHandler: pipeline(requireAuth, validateBody(initiatePaymentSchema)) },
    FrontendPaymentController.initiate
  );
  app.post(
    '/payments/verify',
    { preHandler: pipeline(requireAuth, validateBody(verifyPaymentSchema)) },
    FrontendPaymentController.verify
  );
  app.post(
    '/payments/sandbox-confirm',
    { preHandler: pipeline(requireAuth) },
    FrontendPaymentController.sandboxConfirm
  );
  app.post('/payments/webhook', FrontendPaymentController.webhook);
  app.get(
    '/payments/booking/:id',
    { preHandler: pipeline(requireAuth, requireBookingAccess('participant')) },
    FrontendPaymentController.listByBooking
  );
  app.post(
    '/refunds',
    { preHandler: pipeline(requireAuth, validateBody(createRefundSchema)) },
    FrontendPaymentController.createRefund
  );
}
