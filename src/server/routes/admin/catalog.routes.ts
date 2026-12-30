import type { ApiRouter } from '../../types/http.js';
import { PERMISSIONS } from '../../constants/roles.js';
import { AdminCatalogController } from '../../controllers/admin/catalog.controller.js';
import { requireAdmin } from '../../middlewares/admin.middleware.js';
import { requireAuth } from '../../middlewares/auth.middleware.js';
import { pipeline } from '../../middlewares/policy.middleware.js';
import { validateBody, validateQuery } from '../../middlewares/validation.middleware.js';
import {
  adminCreateCategorySchema,
  adminCreateLocationSchema,
  adminPaginationQuerySchema,
  adminUpdateCategorySchema,
  adminUpdateLocationSchema,
} from '../../validators/admin/admin.validator.js';

export async function adminCatalogRoutes(app: ApiRouter) {
  app.get(
    '/categories',
    { preHandler: pipeline(requireAuth, requireAdmin(PERMISSIONS.ADMIN_MANAGE_CATEGORIES), validateQuery(adminPaginationQuerySchema)) },
    AdminCatalogController.listCategories
  );
  app.post(
    '/categories',
    { preHandler: pipeline(requireAuth, requireAdmin(PERMISSIONS.ADMIN_MANAGE_CATEGORIES), validateBody(adminCreateCategorySchema)) },
    AdminCatalogController.createCategory
  );
  app.patch(
    '/categories/:id',
    { preHandler: pipeline(requireAuth, requireAdmin(PERMISSIONS.ADMIN_MANAGE_CATEGORIES), validateBody(adminUpdateCategorySchema)) },
    AdminCatalogController.updateCategory
  );

  app.get(
    '/locations',
    { preHandler: pipeline(requireAuth, requireAdmin(PERMISSIONS.ADMIN_MANAGE_LOCATIONS), validateQuery(adminPaginationQuerySchema)) },
    AdminCatalogController.listLocations
  );
  app.post(
    '/locations',
    { preHandler: pipeline(requireAuth, requireAdmin(PERMISSIONS.ADMIN_MANAGE_LOCATIONS), validateBody(adminCreateLocationSchema)) },
    AdminCatalogController.createLocation
  );
  app.patch(
    '/locations/:id',
    { preHandler: pipeline(requireAuth, requireAdmin(PERMISSIONS.ADMIN_MANAGE_LOCATIONS), validateBody(adminUpdateLocationSchema)) },
    AdminCatalogController.updateLocation
  );

  app.get(
    '/services',
    { preHandler: pipeline(requireAuth, requireAdmin(), validateQuery(adminPaginationQuerySchema)) },
    AdminCatalogController.listServices
  );
  app.patch(
    '/services/:id',
    { preHandler: pipeline(requireAuth, requireAdmin()) },
    AdminCatalogController.updateServiceStatus
  );
}
