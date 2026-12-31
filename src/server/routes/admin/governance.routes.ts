import type { ApiRouter } from '../../types/http.js';
import { PERMISSIONS } from '../../constants/roles.js';
import { AdminGovernanceController } from '../../controllers/admin/governance.controller.js';
import { requireAdmin } from '../../middlewares/admin.middleware.js';
import { requireAuth } from '../../middlewares/auth.middleware.js';
import { pipeline } from '../../middlewares/policy.middleware.js';
import { validateBody, validateQuery } from '../../middlewares/validation.middleware.js';
import {
  adminBroadcastSchema,
  adminCmsUpsertSchema,
  adminModerateItemSchema,
  adminNavigationUpdateSchema,
  adminPaginationQuerySchema,
  adminSettingsUpdateSchema,
  adminUpdateDisputeSchema,
  adminUpdateTicketSchema,
} from '../../validators/admin/admin.validator.js';

export async function adminGovernanceRoutes(app: ApiRouter) {
  app.get('/reviews', { preHandler: pipeline(requireAuth, requireAdmin(PERMISSIONS.ADMIN_MODERATE), validateQuery(adminPaginationQuerySchema)) }, AdminGovernanceController.listReviews);
  app.patch('/reviews/:id/moderate', { preHandler: pipeline(requireAuth, requireAdmin(PERMISSIONS.ADMIN_MODERATE), validateBody(adminModerateItemSchema)) }, AdminGovernanceController.moderateReview);

  app.get('/portfolio', { preHandler: pipeline(requireAuth, requireAdmin(PERMISSIONS.ADMIN_MODERATE), validateQuery(adminPaginationQuerySchema)) }, AdminGovernanceController.listPortfolio);
  app.patch('/portfolio/:id/moderate', { preHandler: pipeline(requireAuth, requireAdmin(PERMISSIONS.ADMIN_MODERATE), validateBody(adminModerateItemSchema)) }, AdminGovernanceController.moderatePortfolio);

  app.get('/disputes', { preHandler: pipeline(requireAuth, requireAdmin(PERMISSIONS.ADMIN_MODERATE), validateQuery(adminPaginationQuerySchema)) }, AdminGovernanceController.listDisputes);
  app.patch('/disputes/:id', { preHandler: pipeline(requireAuth, requireAdmin(PERMISSIONS.ADMIN_MODERATE), validateBody(adminUpdateDisputeSchema)) }, AdminGovernanceController.updateDispute);

  app.get('/support-tickets', { preHandler: pipeline(requireAuth, requireAdmin(), validateQuery(adminPaginationQuerySchema)) }, AdminGovernanceController.listTickets);
  app.patch('/support-tickets/:id', { preHandler: pipeline(requireAuth, requireAdmin(), validateBody(adminUpdateTicketSchema)) }, AdminGovernanceController.updateTicket);

  app.get('/cms', { preHandler: pipeline(requireAuth, requireAdmin()) }, AdminGovernanceController.listCms);
  app.post('/cms', { preHandler: pipeline(requireAuth, requireAdmin(), validateBody(adminCmsUpsertSchema)) }, AdminGovernanceController.upsertCms);
  app.get('/navigation', { preHandler: pipeline(requireAuth, requireAdmin()) }, AdminGovernanceController.getNavigation);
  app.put('/navigation', { preHandler: pipeline(requireAuth, requireAdmin(), validateBody(adminNavigationUpdateSchema)) }, AdminGovernanceController.saveNavigation);

  app.post('/notifications/broadcast', { preHandler: pipeline(requireAuth, requireAdmin(), validateBody(adminBroadcastSchema)) }, AdminGovernanceController.broadcast);

  app.get('/audit-logs', { preHandler: pipeline(requireAuth, requireAdmin(PERMISSIONS.ADMIN_AUDIT_READ), validateQuery(adminPaginationQuerySchema)) }, AdminGovernanceController.listAuditLogs);
  app.get('/roles', { preHandler: pipeline(requireAuth, requireAdmin()) }, AdminGovernanceController.listRoles);
  app.get('/settings', { preHandler: pipeline(requireAuth, requireAdmin(PERMISSIONS.ADMIN_SETTINGS)) }, AdminGovernanceController.listSettings);
  app.put('/settings', { preHandler: pipeline(requireAuth, requireAdmin(PERMISSIONS.ADMIN_SETTINGS), validateBody(adminSettingsUpdateSchema)) }, AdminGovernanceController.updateSetting);
}
