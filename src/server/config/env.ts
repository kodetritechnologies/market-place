import dotenv from 'dotenv';
import { z } from 'zod';
import path from 'node:path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  API_PREFIX: z.string().default('/api/v1'),

  DB_HOST: z.string().min(1).default('localhost'),
  DB_PORT: z.coerce.number().int().positive().default(27017),
  DB_NAME: z.string().min(1).default('market_place'),
  DB_USERNAME: z.string().optional().default(''),
  DB_PASSWORD: z.string().optional().default(''),
  DB_AUTH_SOURCE: z.string().default('admin'),

  JWT_ACCESS_SECRET: z.string().min(16).default('AAYOJAN-dev-access-secret-min-32-characters'),
  JWT_REFRESH_SECRET: z.string().min(16).default('AAYOJAN-dev-refresh-secret-min-32-characters'),
  JWT_ACCESS_TTL_SECONDS: z.coerce.number().int().positive().default(900),
  JWT_REFRESH_TTL_DAYS: z.coerce.number().int().positive().default(30),
  MEDIA_SIGNING_SECRET: z.string().min(12).default('AAYOJAN-dev-media-signing-secret'),

  OTP_DEBUG_ECHO: z
    .string()
    .optional()
    .transform((v) => v === 'true'),
});

const parsed = EnvSchema.safeParse(process.env);
if (!parsed.success) {
  console.error('Invalid environment configuration:', parsed.error.flatten().fieldErrors);
  throw new Error('Environment validation failed');
}

export const env = parsed.data;
