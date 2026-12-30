import { z } from 'zod';

export const adminLoginSchema = z.object({
  identifier: z.string().trim().min(3),
  password: z.string().min(6),
});

export const adminOtpRequestSchema = z.object({
  identifier: z.string().trim().min(3),
});

export const adminOtpVerifySchema = z.object({
  identifier: z.string().trim().min(3),
  code: z.string().trim().length(6),
});

export type AdminLoginInput = z.infer<typeof adminLoginSchema>;
export type AdminOtpRequestInput = z.infer<typeof adminOtpRequestSchema>;
export type AdminOtpVerifyInput = z.infer<typeof adminOtpVerifySchema>;
