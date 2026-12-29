import type { FastifyInstance } from 'fastify';
import { AdminVendorController } from '../../controllers/admin/vendor.controller.js';
import { PERMISSIONS } from '../../constants/roles.js';
import { requireAdmin } from '../../middlewares/admin.middleware.js';
import { requireAuth } from '../../middlewares/auth.middleware.js';
import { pipeline } from '../../middlewares/policy.middleware.js';
import { validateBody, validateQuery } from '../../middlewares/validation.middleware.js';
import {
  adminVendorQuerySchema,
  adminVendorToggleFeaturedSchema,
  adminVerificationDecisionSchema,
} from '../../validators/admin/admin.validator.js';

export async function adminVendorRoutes(app: FastifyInstance) {
  app.get(
    '/',
    { preHandler: pipeline(requireAuth, requireAdmin(), validateQuery(adminVendorQuerySchema)) },
    AdminVendorController.listVendors
  );
  app.get(
    '/pending',
    { preHandler: pipeline(requireAuth, requireAdmin(PERMISSIONS.ADMIN_VERIFY_VENDOR), validateQuery(adminVendorQuerySchema)) },
    AdminVendorController.listPendingVendors
  );
  app.post(
    '/:id/review',
    { preHandler: pipeline(requireAuth, requireAdmin(PERMISSIONS.ADMIN_VERIFY_VENDOR), validateBody(adminVerificationDecisionSchema)) },
    AdminVendorController.markUnderReview
  );
  app.post(
    '/:id/approve',
    { preHandler: pipeline(requireAuth, requireAdmin(PERMISSIONS.ADMIN_VERIFY_VENDOR), validateBody(adminVerificationDecisionSchema)) },
    AdminVendorController.approve
  );
  app.post(
    '/:id/reject',
    { preHandler: pipeline(requireAuth, requireAdmin(PERMISSIONS.ADMIN_VERIFY_VENDOR), validateBody(adminVerificationDecisionSchema)) },
    AdminVendorController.reject
  );
  app.post(
    '/:id/request-changes',
    { preHandler: pipeline(requireAuth, requireAdmin(PERMISSIONS.ADMIN_VERIFY_VENDOR), validateBody(adminVerificationDecisionSchema)) },
    AdminVendorController.requestChanges
  );
  app.post(
    '/:id/suspend',
    { preHandler: pipeline(requireAuth, requireAdmin(PERMISSIONS.ADMIN_VERIFY_VENDOR), validateBody(adminVerificationDecisionSchema)) },
    AdminVendorController.suspend
  );
  app.patch(
    '/:id/featured',
    { preHandler: pipeline(requireAuth, requireAdmin(), validateBody(adminVendorToggleFeaturedSchema)) },
    AdminVendorController.toggleFeatured
  );
}
