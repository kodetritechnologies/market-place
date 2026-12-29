import { closeDatabase, connectToDatabase } from './config/database.js';
import { env } from './config/env.js';
import { ensureIndexes } from './models/indexes.js';
import { seedDatabase } from './models/seed.js';
import { buildApp } from './app.js';
import { logger } from './utils/logger.js';

async function main() {
  try {
    await connectToDatabase();
    await ensureIndexes();

    const shouldAutoSeed = process.argv.includes('--seed') || env.NODE_ENV === 'development';
    if (shouldAutoSeed) {
      await seedDatabase();
    }

    const app = await buildApp({ logger: true });
    await app.listen({ port: env.PORT, host: '0.0.0.0' });
    logger.info('Market Place Fastify Backend running', { port: env.PORT, prefix: env.API_PREFIX });

    const shutdown = async () => {
      await app.close();
      await closeDatabase();
      process.exit(0);
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  } catch (err) {
    logger.error('Failed to start Sarthak Backend', err);
    process.exit(1);
  }
}

main();
