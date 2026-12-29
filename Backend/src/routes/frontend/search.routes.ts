import type { FastifyInstance } from 'fastify';
import { FrontendSearchController } from '../../controllers/frontend/search.controller.js';
import { pipeline } from '../../middlewares/policy.middleware.js';
import { validateQuery } from '../../middlewares/validation.middleware.js';
import { vendorSearchQuerySchema } from '../../validators/frontend/vendor.validator.js';

export async function frontendSearchRoutes(app: FastifyInstance) {
  app.get('/categories', FrontendSearchController.categories);
  app.get('/locations', FrontendSearchController.locations);
  app.get('/cms', FrontendSearchController.cms);
  app.get(
    '/search/vendors',
    { preHandler: pipeline(validateQuery(vendorSearchQuerySchema)) },
    FrontendSearchController.searchVendors
  );
}
