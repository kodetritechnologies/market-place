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
    <aside className="w-64 h-screen shrink-0 bg-[#090416] text-slate-300 flex flex-col border-r border-purple-500/20 select-none">
      {/* Pinned Brand Header */}
      <div className="h-14 px-4 bg-[#090416] border-b border-purple-500/20 flex items-center justify-between gap-2 shrink-0">
        <img
          src="/admin/images/sarthak-logo.png"
          alt="Sarthak"
          className="h-8 w-auto block"
        />
        <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md bg-orange-500/15 text-orange-300 border border-orange-400/25 shrink-0">
          Admin
        </span>
      </div>

      {/* Compact Navigation — No Visible Scrollbar Slider */}
      <nav className="flex-1 overflow-y-auto no-scrollbar px-3 py-2.5 space-y-2.5">
        {ADMIN_NAV_GROUPS.map((section) => (
          <div key={section.group} className="space-y-0.5">
            <p className="px-2.5 pb-0.5 text-[9.5px] font-semibold uppercase tracking-widest text-slate-500">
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
                    className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      active
                        ? 'bg-gradient-to-r from-[#7C3AED]/25 to-[#F97316]/15 text-white border border-purple-400/35 shadow-[0_0_12px_rgba(124,58,237,0.18)]'
                        : 'text-slate-400 hover:bg-white/5 hover:text-slate-100 border border-transparent'
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-orange-300' : 'text-slate-500'}`} />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Pinned Footer Card */}
      <div className="p-3 border-t border-purple-500/20 bg-[#070312] space-y-2.5 shrink-0">
        <a
          href={process.env.NEXT_PUBLIC_WEB_URL || 'http://localhost:3000'}
          target="_blank"
          rel="noreferrer"
          className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-[#120C27] border border-purple-500/25 text-[11px] font-medium text-slate-300 hover:text-white hover:border-purple-400/50 transition-colors"
        >
          <span>Open Public Marketplace</span>
          <ExternalLink className="w-3.5 h-3.5 text-orange-300" />
        </a>

        <div className="flex items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-7 h-7 rounded-full bg-purple-600/30 border border-purple-400/35 text-purple-200 text-[11px] font-bold flex items-center justify-center shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white truncate">{admin?.full_name || 'Admin'}</p>
              <p className="text-[10px] text-slate-400 uppercase tracking-wider truncate">
                {admin?.platform_role?.replace('_', ' ') || 'Super Admin'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={async () => {
              await logout();
              router.push('/login');
            }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-white/5 transition-colors"
            title="Log out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
