import { z } from 'zod';

export const adminLoginSchema = z.object({
  identifier: z.string().trim().min(3),
  password: z.string().min(6),
});

export type AdminLoginInput = z.infer<typeof adminLoginSchema>;
