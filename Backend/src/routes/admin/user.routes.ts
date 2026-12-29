import type { FastifyInstance } from 'fastify';
import { AdminUserController } from '../../controllers/admin/user.controller.js';
import { requireAdmin } from '../../middlewares/admin.middleware.js';
import { requireAuth } from '../../middlewares/auth.middleware.js';
import { pipeline } from '../../middlewares/policy.middleware.js';
import { validateBody, validateQuery } from '../../middlewares/validation.middleware.js';
import { adminUpdateUserStatusSchema, adminUsersQuerySchema } from '../../validators/admin/user.validator.js';

export async function adminUserRoutes(app: FastifyInstance) {
  app.get(
    '/',
    { preHandler: pipeline(requireAuth, requireAdmin(), validateQuery(adminUsersQuerySchema)) },
    AdminUserController.listUsers
  );
  app.patch(
    '/:id/status',
    { preHandler: pipeline(requireAuth, requireAdmin(), validateBody(adminUpdateUserStatusSchema)) },
    AdminUserController.updateStatus
  );
}
