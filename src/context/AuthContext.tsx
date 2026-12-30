'use client';

import { createContext } from 'react';
import type { UserSessionPayload } from '@/services/auth.service';

export interface AuthContextValue {
  user: UserSessionPayload | null;
  loading: boolean;
  refreshUser: () => Promise<void>;
  login: (identifier: string, password: string) => Promise<UserSessionPayload>;
  register: (payload: {
    full_name: string;
    email: string;
    mobile: string;
    password?: string;
    account_type: 'customer_individual' | 'customer_business' | 'individual_vendor' | 'vendor_company';
    organization_name?: string;
    city_name?: string;
    gstin?: string;
    marketing_whatsapp?: boolean;
  }) => Promise<UserSessionPayload>;
  switchOrganization: (organizationId: string | null) => Promise<void>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
