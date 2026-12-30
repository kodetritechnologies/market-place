import type { ApiRouter } from '../../types/http.js';
import { FrontendProfileController } from '../../controllers/frontend/profile.controller.js';
import { FrontendUserController } from '../../controllers/frontend/user.controller.js';
import { requireAuth } from '../../middlewares/auth.middleware.js';
import { pipeline } from '../../middlewares/policy.middleware.js';
import { validateBody } from '../../middlewares/validation.middleware.js';
import { updateProfileSchema } from '../../validators/frontend/user.validator.js';

export async function frontendUserRoutes(app: ApiRouter) {
  app.get('/users/profile', { preHandler: pipeline(requireAuth) }, FrontendProfileController.getProfile);
  app.patch(
    '/users/profile',
    { preHandler: pipeline(requireAuth, validateBody(updateProfileSchema)) },
    FrontendProfileController.updateProfile
  );

  app.get('/favorites', { preHandler: pipeline(requireAuth) }, FrontendUserController.getFavorites);
  app.post('/favorites/:vendorId', { preHandler: pipeline(requireAuth) }, FrontendUserController.toggleFavorite);

  app.get('/notifications', { preHandler: pipeline(requireAuth) }, FrontendUserController.listNotifications);
  app.patch('/notifications/read-all', { preHandler: pipeline(requireAuth) }, FrontendUserController.markAllRead);
  app.patch('/notifications/:id/read', { preHandler: pipeline(requireAuth) }, FrontendUserController.markRead);
}
