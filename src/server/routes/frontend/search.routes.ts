import type { ApiRouter } from '../../types/http.js';
import { FrontendSearchController } from '../../controllers/frontend/search.controller.js';
import { pipeline } from '../../middlewares/policy.middleware.js';
import { validateQuery } from '../../middlewares/validation.middleware.js';
import { vendorSearchQuerySchema } from '../../validators/frontend/vendor.validator.js';

export async function frontendSearchRoutes(app: ApiRouter) {
  app.get('/categories', FrontendSearchController.categories);
  app.get('/locations', FrontendSearchController.locations);
  app.get('/cms', FrontendSearchController.cms);
  app.get('/navigation', FrontendSearchController.navigation);
  app.get(
    '/search/vendors',
    { preHandler: pipeline(validateQuery(vendorSearchQuerySchema)) },
    FrontendSearchController.searchVendors
  );
}
