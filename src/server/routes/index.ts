import type { FastifyInstance } from 'fastify';
import { registerAdminRoutes } from './admin/index.js';
import { registerFrontendRoutes } from './frontend/index.js';

export async function registerApiRoutes(app: FastifyInstance) {
  await app.register(registerFrontendRoutes);
  await app.register(registerAdminRoutes, { prefix: '/admin' });
}
