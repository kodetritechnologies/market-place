'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { AdminAuthContext } from '@/context/AdminAuthContext';
import { adminAuthService, type AdminUserPayload } from '@/services/admin/auth.service';
import { adminSessionStore } from '@/store/adminSession.store';

export function AdminAuthProvider({ children }: { children: React.ReactNode }) {
  const [admin, setAdmin] = useState<AdminUserPayload | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = adminSessionStore.getAccessToken();
    if (!token) {
      setLoading(false);
      return;
    }
    adminAuthService
      .me()
      .then(setAdmin)
      .catch(() => {
        adminSessionStore.clear();
        setAdmin(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (identifier: string, password: string) => {
    const res = await adminAuthService.login(identifier, password);
    setAdmin(res.user);
    return res.user;
  }, []);

  const loginWithOtp = useCallback(async (identifier: string, code: string) => {
    const res = await adminAuthService.verifyOtp(identifier, code);
    setAdmin(res.user);
    return res.user;
  }, []);

  const logout = useCallback(async () => {
    await adminAuthService.logout();
    setAdmin(null);
  }, []);

  return (
    <AdminAuthContext.Provider value={{ admin, loading, login, loginWithOtp, logout }}>
      {children}
    </AdminAuthContext.Provider>
  );
}
