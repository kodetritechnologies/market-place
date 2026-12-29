import { z } from 'zod';
import { USER_STATUSES } from '../../constants/roles.js';

export const adminUsersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
  q: z.string().trim().optional(),
  status: z.enum(USER_STATUSES).optional(),
  platform_role: z.string().trim().optional(),
});

export const adminUpdateUserStatusSchema = z.object({
  status: z.enum(['active', 'inactive', 'suspended']),
  reason: z.string().trim().max(500).optional(),
});
