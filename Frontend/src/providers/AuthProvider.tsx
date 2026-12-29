'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { AuthContext } from '@/context/AuthContext';
import { authService, type UserSessionPayload } from '@/services/auth.service';
import { sessionStore } from '@/store/session.store';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserSessionPayload | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    const token = sessionStore.getAccessToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const me = await authService.me();
      setUser(me);
    } catch {
      sessionStore.clear();
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  const login = useCallback(async (identifier: string, password: string) => {
    const res = await authService.login(identifier, password);
    setUser(res.user);
    return res.user;
  }, []);

  const register = useCallback(async (payload: Parameters<typeof authService.register>[0]) => {
    const res = await authService.register(payload);
    setUser(res.user);
    return res.user;
  }, []);

  const switchOrganization = useCallback(async (organizationId: string | null) => {
    const res = await authService.switchContext(organizationId);
    setUser(res.user);
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, refreshUser, login, register, switchOrganization, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
