import type { IncomingMessage, ServerResponse } from 'node:http';
import type { FastifyInstance } from 'fastify';
import { buildApp } from './app.js';
import { connectToDatabase } from './config/database.js';
import { ensureIndexes } from './models/indexes.js';

let appPromise: Promise<FastifyInstance> | null = null;
let indexesEnsured = false;

async function getInitializedApp(): Promise<FastifyInstance> {
  await connectToDatabase();

  if (!indexesEnsured) {
    await ensureIndexes();
    indexesEnsured = true;
  }

  if (!appPromise) {
    appPromise = (async () => {
      const app = await buildApp({ logger: false });
      await app.ready();
      return app;
    })();
  }

  return appPromise;
}

export async function handleVercelRequest(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const app = await getInitializedApp();
  app.server.emit('request', req, res);
}
