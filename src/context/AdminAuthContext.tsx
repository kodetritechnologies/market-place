'use client';

import { createContext } from 'react';
import type { AdminUserPayload } from '@/services/admin/auth.service';

export interface AdminAuthContextValue {
  admin: AdminUserPayload | null;
  loading: boolean;
  login: (identifier: string, password: string) => Promise<AdminUserPayload>;
  loginWithOtp: (identifier: string, code: string) => Promise<AdminUserPayload>;
  logout: () => Promise<void>;
}

export const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);
