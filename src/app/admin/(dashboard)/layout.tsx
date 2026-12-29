'use client';

import React, { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { AdminSidebar } from '@/components/admin/layout/AdminSidebar';
import { useAdminAuth } from '@/hooks/useAdminAuth';

export default function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  const { admin, loading } = useAdminAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !admin) {
      router.replace('/admin/login');
    }
  }, [admin, loading, router]);

  if (loading || !admin) {
    return <div className="min-h-screen bg-canvas flex items-center justify-center text-sm text-muted">Verifying Admin Session...</div>;
  }

  const pageTitle = pathname
    .replace(/^\/admin\/?/, '')
    .split('/')[0]
    .replace(/-/g, ' ')
    .replace(/^\w/, (c) => c.toUpperCase());

  return (
    <div className="h-screen w-screen overflow-hidden flex bg-canvas text-ink">
      <AdminSidebar />
      <div className="flex-1 h-screen flex flex-col min-w-0 overflow-hidden bg-[radial-gradient(ellipse_at_top_right,_rgba(124,58,237,0.08),_transparent_50%)]">
        {/* Sticky Page Header inside Right Scroll Pane */}
        <header className="h-14 shrink-0 bg-[#0B061D]/90 backdrop-blur-md border-b border-border px-6 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-muted">
            <span className="font-medium text-slate-400">Console</span>
            <span>/</span>
            <span className="font-semibold text-ink">{pageTitle || 'Dashboard'}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              Indore Cluster Connected
            </span>
          </div>
        </header>

        {/* Independently Scrollable Page Content */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8">{children}</main>
      </div>
    </div>
  );
}
