import type { FastifyInstance } from 'fastify';
import { PERMISSIONS } from '../../constants/roles.js';
import { AdminFinanceController } from '../../controllers/admin/finance.controller.js';
import { requireAdmin } from '../../middlewares/admin.middleware.js';
import { requireAuth } from '../../middlewares/auth.middleware.js';
import { pipeline } from '../../middlewares/policy.middleware.js';
import { validateBody, validateQuery } from '../../middlewares/validation.middleware.js';
import {
  adminPaginationQuerySchema,
  adminProcessPayoutSchema,
  adminSubscriptionPlanSchema,
} from '../../validators/admin/admin.validator.js';

export async function adminFinanceRoutes(app: FastifyInstance) {
  app.get('/events', { preHandler: pipeline(requireAuth, requireAdmin(), validateQuery(adminPaginationQuerySchema)) }, AdminFinanceController.listEvents);
  app.get('/bookings', { preHandler: pipeline(requireAuth, requireAdmin(), validateQuery(adminPaginationQuerySchema)) }, AdminFinanceController.listBookings);
  app.get('/quotations', { preHandler: pipeline(requireAuth, requireAdmin(), validateQuery(adminPaginationQuerySchema)) }, AdminFinanceController.listQuotations);
  app.get('/payments', { preHandler: pipeline(requireAuth, requireAdmin(PERMISSIONS.ADMIN_FINANCE), validateQuery(adminPaginationQuerySchema)) }, AdminFinanceController.listPayments);
  app.get('/commissions', { preHandler: pipeline(requireAuth, requireAdmin(PERMISSIONS.ADMIN_FINANCE), validateQuery(adminPaginationQuerySchema)) }, AdminFinanceController.listCommissions);
  app.get('/payouts', { preHandler: pipeline(requireAuth, requireAdmin(PERMISSIONS.ADMIN_FINANCE), validateQuery(adminPaginationQuerySchema)) }, AdminFinanceController.listPayouts);
  app.post('/payouts/process', { preHandler: pipeline(requireAuth, requireAdmin(PERMISSIONS.ADMIN_FINANCE), validateBody(adminProcessPayoutSchema)) }, AdminFinanceController.processPayout);
  app.get('/subscriptions', { preHandler: pipeline(requireAuth, requireAdmin(PERMISSIONS.ADMIN_FINANCE)) }, AdminFinanceController.listSubscriptions);
  app.post('/subscription-plans', { preHandler: pipeline(requireAuth, requireAdmin(PERMISSIONS.ADMIN_FINANCE), validateBody(adminSubscriptionPlanSchema)) }, AdminFinanceController.upsertPlan);
}
