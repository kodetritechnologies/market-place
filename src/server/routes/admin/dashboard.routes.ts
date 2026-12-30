import type { ApiRouter } from '../../types/http.js';
import { AdminDashboardController } from '../../controllers/admin/dashboard.controller.js';
import { requireAdmin } from '../../middlewares/admin.middleware.js';
import { requireAuth } from '../../middlewares/auth.middleware.js';
import { pipeline } from '../../middlewares/policy.middleware.js';

export async function adminDashboardRoutes(app: ApiRouter) {
  app.get('/', { preHandler: pipeline(requireAuth, requireAdmin()) }, AdminDashboardController.getDashboard);
  app.get('/reports', { preHandler: pipeline(requireAuth, requireAdmin()) }, AdminDashboardController.getReports);
}
