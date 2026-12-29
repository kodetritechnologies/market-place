import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Fastify from 'fastify';
import cookie from '@fastify/cookie';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import multipart from '@fastify/multipart';
import rateLimit from '@fastify/rate-limit';
import staticFiles from '@fastify/static';
import { buildCorsOptions } from './config/cors.js';
import { env } from './config/env.js';
import { registerErrorMiddleware } from './middlewares/error.middleware.js';
import { registerApiRoutes } from './routes/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const isServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
const PUBLIC_UPLOAD_DIR = isServerless
  ? '/tmp/sarthak-uploads/public'
  : path.resolve(__dirname, '../uploads/public');

export async function buildApp(options: { logger?: boolean } = {}) {
  const app = Fastify({
    logger: options.logger ?? env.NODE_ENV === 'development',
    trustProxy: true,
  });

  await fs.mkdir(PUBLIC_UPLOAD_DIR, { recursive: true });

  await app.register(helmet, {
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  });
  await app.register(cors, buildCorsOptions());
  await app.register(cookie);
  await app.register(rateLimit, {
    global: false,
    max: 100,
    timeWindow: '1 minute',
  });
  await app.register(multipart, {
    limits: { fileSize: 15 * 1024 * 1024, files: 1 },
  });
  await app.register(staticFiles, {
    root: PUBLIC_UPLOAD_DIR,
    prefix: '/uploads/public/',
    decorateReply: false,
  });

  app.get('/health', async () => ({
    status: 'ok',
    service: 'market-place-backend',
    timestamp: new Date().toISOString(),
  }));

  await app.register(registerApiRoutes, { prefix: env.API_PREFIX });
  registerErrorMiddleware(app);

  return app;
}
