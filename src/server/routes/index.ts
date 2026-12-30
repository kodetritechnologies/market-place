import type { ApiRouter } from '../types/http.js';
import { registerAdminRoutes } from './admin/index.js';
import { registerFrontendRoutes } from './frontend/index.js';

export async function registerApiRoutes(app: ApiRouter) {
  await app.register(registerFrontendRoutes);
  await app.register(registerAdminRoutes, { prefix: '/admin' });
}
