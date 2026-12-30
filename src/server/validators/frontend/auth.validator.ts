import { z } from 'zod';

export const registerSchema = z.object({
  full_name: z.string().trim().min(2).max(120),
  email: z.string().trim().email(),
  mobile: z.string().trim().min(8).max(16),
  password: z.string().min(6).max(100).optional(),
  account_type: z
    .enum(['customer_individual', 'customer_business', 'individual_vendor', 'vendor_company'])
    .default('customer_individual'),
  organization_name: z.string().trim().min(2).max(150).optional(),
  city_name: z.string().trim().max(100).optional(),
  gstin: z.string().trim().max(30).optional(),
  marketing_whatsapp: z.boolean().optional(),
});

export const loginSchema = z.object({
  identifier: z.string().trim().min(3),
  password: z.string().min(6),
});

export const otpRequestSchema = z.object({
  target: z.string().trim().min(3),
  channel: z.enum(['mobile', 'email']).default('mobile'),
  purpose: z.enum(['register', 'login', 'verify_contact']).default('verify_contact'),
});

export const otpVerifySchema = z.object({
  target: z.string().trim().min(3),
  purpose: z.enum(['register', 'login', 'verify_contact']).default('verify_contact'),
  code: z.string().trim().length(6),
});

export const refreshTokenSchema = z.object({
  refresh_token: z.string().min(10).optional(),
});

export const switchContextSchema = z.object({
  organization_id: z.string().trim().nullable(),
});
