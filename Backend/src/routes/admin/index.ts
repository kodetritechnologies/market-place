import type { FastifyInstance } from 'fastify';
import { adminAuthRoutes } from './auth.routes.js';
import { adminCatalogRoutes } from './catalog.routes.js';
import { adminDashboardRoutes } from './dashboard.routes.js';
import { adminFinanceRoutes } from './finance.routes.js';
import { adminGovernanceRoutes } from './governance.routes.js';
import { adminUserRoutes } from './user.routes.js';
import { adminVendorRoutes } from './vendor.routes.js';

export async function registerAdminRoutes(app: FastifyInstance) {
  await app.register(adminAuthRoutes, { prefix: '/auth' });
  await app.register(adminDashboardRoutes, { prefix: '/dashboard' });
  await app.register(adminUserRoutes, { prefix: '/users' });
  await app.register(adminVendorRoutes, { prefix: '/vendors' });
  await app.register(adminCatalogRoutes);
  await app.register(adminFinanceRoutes);
  await app.register(adminGovernanceRoutes);
}
