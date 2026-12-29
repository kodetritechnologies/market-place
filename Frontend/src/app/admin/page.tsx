'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAdminAuth } from '@/hooks/useAdminAuth';

export default function AdminHomeRedirect() {
  const { admin, loading } = useAdminAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (admin) router.replace('/admin/dashboard');
    else router.replace('/admin/login');
  }, [admin, loading, router]);

  return <div className="min-h-screen flex items-center justify-center text-sm text-muted">Loading Admin Console...</div>;
}
