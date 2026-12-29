import dotenv from 'dotenv';
import { z } from 'zod';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  API_PREFIX: z.string().default('/api/v1'),
  CORS_ORIGIN: z.string().default('http://localhost:3000,http://localhost:3001'),

  MONGODB_URI: z.string().optional(),
  DB_HOST: z.string().min(1).default('localhost'),
  DB_PORT: z.coerce.number().int().positive().default(27017),
  DB_NAME: z.string().min(1).default('market_place'),
  DB_USERNAME: z.string().optional().default(''),
  DB_PASSWORD: z.string().optional().default(''),
  DB_PASS: z.string().optional().default(''),
  DB_AUTH_SOURCE: z.string().default('admin'),

  JWT_ACCESS_SECRET: z.string().min(16).default('sarthak-dev-access-secret-min-32-characters'),
  JWT_REFRESH_SECRET: z.string().min(16).default('sarthak-dev-refresh-secret-min-32-characters'),
  JWT_ACCESS_TTL_SECONDS: z.coerce.number().int().positive().default(900),
  JWT_REFRESH_TTL_DAYS: z.coerce.number().int().positive().default(30),
  MEDIA_SIGNING_SECRET: z.string().min(12).default('sarthak-dev-media-signing-secret'),

  PAYMENT_GATEWAY_MODE: z.enum(['sandbox', 'razorpay']).default('sandbox'),
  RAZORPAY_KEY_ID: z.string().optional().default(''),
  RAZORPAY_KEY_SECRET: z.string().optional().default(''),
  RAZORPAY_WEBHOOK_SECRET: z.string().default('sarthak-webhook-secret-dev'),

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
