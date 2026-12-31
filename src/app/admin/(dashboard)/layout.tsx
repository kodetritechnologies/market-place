'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ExternalLink, LogOut } from 'lucide-react';
import { AdminSidebar } from '@/components/admin/layout/AdminSidebar';
import { useAdminAuth } from '@/hooks/useAdminAuth';

export default function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  const { admin, loading, logout } = useAdminAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !admin) {
      router.replace('/admin/login');
    }
  }, [admin, loading, router]);

  if (loading || !admin) {
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center text-sm text-muted">
        Verifying Admin Session...
      </div>
    );
  }

  const pageTitle = pathname
    .replace(/^\/admin\/?/, '')
    .split('/')[0]
    .replace(/-/g, ' ')
    .replace(/^\w/, (c) => c.toUpperCase());

  const initials = (admin?.full_name || 'AD')
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');

  return (
    <div className="h-screen w-screen overflow-hidden flex bg-canvas text-ink">
      <AdminSidebar />
      <div className="flex-1 h-screen flex flex-col min-w-0 overflow-hidden bg-[radial-gradient(ellipse_at_top_right,_rgba(200,75,49,0.06),_transparent_52%)]">
        {/* Sticky Page Header inside Right Scroll Pane */}
        <header className="h-14 shrink-0 bg-canvas/90 backdrop-blur-md border-b border-border px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-muted min-w-0">
            <span className="font-medium text-muted hidden sm:inline">AAYOJAN Console</span>
            <span className="hidden sm:inline">/</span>
            <span className="font-semibold text-ink truncate">{pageTitle || 'Dashboard'}</span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-verified-soft text-verified border border-verified/30">
              <span className="w-1.5 h-1.5 rounded-full bg-verified" />
              Indore Cluster Connected
            </span>

            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface border border-border text-[11px] font-semibold text-ink hover:border-accent transition-colors"
            >
              <span className="hidden sm:inline">Public Marketplace</span>
              <ExternalLink className="w-3.5 h-3.5 text-accent" />
            </Link>

            <div className="flex items-center gap-2 pl-3 border-l border-border">
              <div className="w-7 h-7 rounded-full bg-marigold-soft border border-marigold/40 text-marigold-dark text-[11px] font-serif font-semibold flex items-center justify-center shrink-0">
                {initials}
              </div>
              <div className="hidden md:block leading-tight min-w-0">
                <p className="text-xs font-semibold text-ink truncate max-w-[130px]">
                  {admin?.full_name || 'Admin'}
                </p>
                <p className="text-[10px] text-muted uppercase tracking-wider truncate">
                  {admin?.platform_role?.replace('_', ' ') || 'Super Admin'}
                </p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await logout();
                  router.push('/admin/login');
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-muted hover:text-rose-600 hover:bg-rose-50 transition-colors text-xs font-medium"
                title="Log out"
                aria-label="Log out"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </header>

        {/* Independently Scrollable Page Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          <div key={pathname} className="page-enter">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
