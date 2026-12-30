'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  BarChart3,
  Briefcase,
  CalendarRange,
  ExternalLink,
  FileText,
  Layers,
  LayoutDashboard,
  LogOut,
  MapPin,
  MessageSquareWarning,
  ScrollText,
  Settings,
  ShieldCheck,
  Store,
  Users,
  Wallet,
} from 'lucide-react';
import { ADMIN_NAV_GROUPS } from '@/constants/adminNav';
import { useAdminAuth } from '@/hooks/useAdminAuth';

const NAV_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  dashboard: LayoutDashboard,
  reports: BarChart3,
  verification: ShieldCheck,
  vendors: Store,
  users: Users,
  categories: Layers,
  services: Briefcase,
  locations: MapPin,
  bookings: CalendarRange,
  finance: Wallet,
  moderation: MessageSquareWarning,
  cms: FileText,
  audit: ScrollText,
  settings: Settings,
};

export function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { admin, logout } = useAdminAuth();

  const initials = (admin?.full_name || 'AD')
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');

  return (
    <aside className="w-64 h-screen shrink-0 bg-sidebar text-[#F5EFE6] flex flex-col border-r border-white/10 select-none">
      {/* Pinned Brand Header */}
      <div className="h-14 px-4 bg-sidebar border-b border-white/10 flex items-center justify-between gap-2 shrink-0">
        <img
          src="/admin/images/aayojan-logo.svg"
          alt="AAYOJAN"
          className="h-8 w-auto block"
        />
        <span className="text-[10px] font-semibold uppercase tracking-[0.12em] px-2 py-0.5 rounded-full bg-gold/20 text-[#F2D59B] border border-gold/40 shrink-0">
          Admin
        </span>
      </div>

      {/* Compact Navigation */}
      <nav aria-label="Admin navigation" className="flex-1 overflow-y-auto no-scrollbar px-3 py-3 space-y-3">
        {ADMIN_NAV_GROUPS.map((section) => (
          <div key={section.group} className="space-y-0.5">
            <p className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A89A8E]">
              {section.group}
            </p>
            <div className="space-y-0.5">
              {section.items.map((item) => {
                const active = pathname === item.href;
                const Icon = NAV_ICONS[item.icon] ?? LayoutDashboard;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    className={`flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium transition-colors ${
                      active
                        ? 'bg-marigold/20 text-white border border-marigold/45'
                        : 'text-[#CFC3B8] hover:bg-white/[0.06] hover:text-white border border-transparent'
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-[#F29C84]' : 'text-[#A89A8E]'}`} />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Pinned Footer Card */}
      <div className="p-3 border-t border-white/10 bg-[#201219] space-y-2.5 shrink-0">
        <Link
          href="/"
          className="flex items-center justify-between px-3 py-2 rounded-xl bg-white/[0.06] border border-white/10 text-[11px] font-medium text-[#F5EFE6] hover:border-gold/50 transition-colors"
        >
          <span>Open Public Marketplace</span>
          <ExternalLink className="w-3.5 h-3.5 text-[#F2D59B]" />
        </Link>

        <div className="flex items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-7 h-7 rounded-full bg-gold/25 border border-gold/50 text-[#FAF5ED] text-[11px] font-serif font-semibold flex items-center justify-center shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white truncate">{admin?.full_name || 'Admin'}</p>
              <p className="text-[10px] text-[#A89A8E] uppercase tracking-wider truncate">
                {admin?.platform_role?.replace('_', ' ') || 'Super Admin'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={async () => {
              await logout();
              router.push('/admin/login');
            }}
            className="p-1.5 rounded-lg text-[#A89A8E] hover:text-rose-300 hover:bg-white/[0.08] transition-colors"
            title="Log out"
            aria-label="Log out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
