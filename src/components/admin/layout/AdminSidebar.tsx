'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BarChart3,
  Briefcase,
  CalendarRange,
  ChevronDown,
  FileText,
  Layers,
  LayoutDashboard,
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

  const [openDropdowns, setOpenDropdowns] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const next: Record<string, boolean> = {};
    for (const section of ADMIN_NAV_GROUPS) {
      for (const item of section.items) {
        if (item.children?.some((c) => pathname === c.href || pathname.startsWith(`${c.href}/`))) {
          next[item.href] = true;
        }
      }
    }
    if (Object.keys(next).length > 0) {
      setOpenDropdowns((prev) => ({ ...prev, ...next }));
    }
  }, [pathname]);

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
                const Icon = NAV_ICONS[item.icon] ?? LayoutDashboard;

                if (item.children && item.children.length > 0) {
                  const childActive = item.children.some((c) => pathname === c.href);
                  const isOpen = Boolean(openDropdowns[item.href]);

                  return (
                    <div key={item.href} className="space-y-0.5">
                      <button
                        type="button"
                        onClick={() =>
                          setOpenDropdowns((prev) => ({ ...prev, [item.href]: !prev[item.href] }))
                        }
                        aria-expanded={isOpen}
                        className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-xs font-medium transition-colors ${
                          childActive
                            ? 'bg-white/[0.08] text-white border border-marigold/35'
                            : 'text-[#CFC3B8] hover:bg-white/[0.06] hover:text-white border border-transparent'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <Icon className={`w-3.5 h-3.5 shrink-0 ${childActive ? 'text-[#F29C84]' : 'text-[#A89A8E]'}`} />
                          <span className="truncate">{item.label}</span>
                        </span>
                        <ChevronDown
                          className={`w-3.5 h-3.5 shrink-0 text-[#A89A8E] transition-transform duration-200 ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>

                      {isOpen && (
                        <div className="ml-4 pl-2.5 border-l border-white/10 space-y-0.5 py-0.5">
                          {item.children.map((child) => {
                            const active = pathname === child.href;
                            return (
                              <Link
                                key={child.href}
                                href={child.href}
                                aria-current={active ? 'page' : undefined}
                                className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[11px] font-medium transition-colors ${
                                  active
                                    ? 'bg-marigold/20 text-white border border-marigold/45'
                                    : 'text-[#BFB2A7] hover:bg-white/[0.06] hover:text-white border border-transparent'
                                }`}
                              >
                                <span
                                  className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                    active ? 'bg-[#F29C84]' : 'bg-[#7E6F64]'
                                  }`}
                                />
                                <span className="truncate">{child.label}</span>
                              </Link>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                }

                const active = pathname === item.href;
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
    </aside>
  );
}
