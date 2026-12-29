'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Calendar, LogOut, Menu, ShieldCheck, Store, User, X } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { APP_CONSTANTS } from '@/constants/navigation';

const NAV_ITEMS = [
  { href: '/vendors', label: 'Vendors' },
  { href: '/categories', label: 'Categories' },
  { href: '/guide', label: 'Planning Guides' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Support' },
] as const;

function isRouteActive(pathname: string, href: string) {
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Navbar() {
  const { user, logout, switchOrganization } = useAuth();
  const pathname = usePathname() || '/';
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const isVendor = user?.vendor_profile || user?.active_org_role?.includes('vendor') || user?.active_org_role === 'company_owner';
  const isAdmin = user?.platform_role === 'super_admin' || user?.platform_role === 'platform_ops';

  return (
    <header className="sticky top-0 z-40 bg-[#090416]/95 backdrop-blur-md border-b border-purple-500/20 text-slate-200 shadow-[0_4px_24px_rgba(9,4,22,0.35)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 sm:h-[70px] flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3 group shrink-0" aria-current={pathname === '/' ? 'page' : undefined}>
          <img
            src="/images/sarthak-logo.png"
            alt="Sarthak — Plan, Organize, Celebrate"
            className="h-9 sm:h-11 w-auto block transition-transform duration-200 group-hover:scale-[1.02]"
          />
          <span className="hidden lg:inline-flex items-center text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-orange-500/15 text-orange-300 border border-orange-400/25">
            Indore Launch
          </span>
        </Link>

        <nav aria-label="Main navigation" className="hidden md:flex items-center gap-1.5 text-sm font-medium">
          {NAV_ITEMS.map((item) => {
            const active = isRouteActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`relative px-3.5 py-2 rounded-xl transition-all whitespace-nowrap ${
                  active
                    ? 'text-white font-semibold bg-white/12 border border-purple-400/35 shadow-[0_0_16px_rgba(168,85,247,0.2)]'
                    : 'text-slate-300 hover:text-white hover:bg-white/5 border border-transparent'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-gradient-to-r from-[#7C3AED] via-[#C084FC] to-[#F97316]"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center gap-2.5 shrink-0">
          {user ? (
            <>
              {user.organizations.length > 1 && (
                <select
                  aria-label="Switch active organization"
                  value={user.active_organization_id ?? ''}
                  onChange={(e) => void switchOrganization(e.target.value || null)}
                  className="text-xs border border-purple-500/30 rounded-lg px-2.5 py-1.5 bg-[#130A26] text-slate-100 focus:outline-none focus:border-orange-400/50"
                >
                  <option value="">Personal Context</option>
                  {user.organizations.map((org) => (
                    <option key={org.organization_id} value={org.organization_id}>
                      {org.name} ({org.role_name})
                    </option>
                  ))}
                </select>
              )}

              <Link
                href="/dashboard"
                aria-current={isRouteActive(pathname, '/dashboard') ? 'page' : undefined}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  isRouteActive(pathname, '/dashboard')
                    ? 'bg-orange-500/20 text-orange-200 border border-orange-400/50 shadow-[0_0_12px_rgba(249,115,22,0.2)]'
                    : 'bg-white/10 text-slate-100 hover:bg-white/15 border border-white/10'
                }`}
              >
                <Calendar className="w-3.5 h-3.5" />
                Events
              </Link>

              {isVendor && (
                <Link
                  href="/vendor"
                  aria-current={isRouteActive(pathname, '/vendor') ? 'page' : undefined}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    isRouteActive(pathname, '/vendor')
                      ? 'bg-gradient-to-r from-[#7C3AED] to-[#F97316] text-white ring-2 ring-orange-300/60'
                      : 'bg-purple-600/85 text-white hover:bg-purple-500 border border-purple-400/30'
                  }`}
                >
                  <Store className="w-3.5 h-3.5" />
                  Vendor Studio
                </Link>
              )}

              {isAdmin && (
                <a
                  href={APP_CONSTANTS.ADMIN_APP_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-500/15 text-amber-200 border border-amber-400/35 hover:bg-amber-500/25 transition-colors"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Admin Panel
                </a>
              )}

              <div className="flex items-center gap-2 pl-2.5 border-l border-purple-500/25">
                <span className="text-xs font-medium text-slate-200 max-w-[120px] truncate flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-purple-300 shrink-0" />
                  {user.full_name}
                </span>
                <button
                  type="button"
                  onClick={async () => {
                    await logout();
                    router.push('/');
                  }}
                  title="Log out"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-300 hover:bg-rose-500/15 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </>
          ) : (
            <>
              <Link
                href="/login"
                aria-current={isRouteActive(pathname, '/login') ? 'page' : undefined}
                className={`text-sm font-medium px-3.5 py-2 rounded-xl transition-all ${
                  isRouteActive(pathname, '/login')
                    ? 'text-white bg-white/12 border border-orange-400/45 shadow-[0_0_14px_rgba(249,115,22,0.18)]'
                    : 'text-slate-200 hover:text-white hover:bg-white/10 border border-transparent'
                }`}
              >
                Sign In
              </Link>
              <Link
                href="/register"
                aria-current={isRouteActive(pathname, '/register') ? 'page' : undefined}
                className={`text-sm font-semibold px-4 py-2 rounded-xl bg-gradient-to-r from-[#7C3AED] via-[#A855F7] to-[#F97316] text-white hover:brightness-110 shadow-[0_2px_14px_rgba(124,58,237,0.35)] transition-all ${
                  isRouteActive(pathname, '/register') ? 'ring-2 ring-orange-300/80 ring-offset-2 ring-offset-[#090416]' : ''
                }`}
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="md:hidden p-2 rounded-lg border border-purple-500/30 text-slate-200 hover:bg-white/10"
          onClick={() => setOpen((o) => !o)}
          aria-label="Toggle navigation"
          aria-expanded={open}
        >
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-purple-500/20 bg-[#0F0722] px-4 py-4 space-y-1.5 text-sm">
          {NAV_ITEMS.map((item) => {
            const active = isRouteActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                aria-current={active ? 'page' : undefined}
                className={`block py-2 px-3 rounded-lg transition-colors ${
                  active
                    ? 'bg-purple-500/20 text-white font-semibold border-l-2 border-[#F97316]'
                    : 'text-slate-300 hover:text-white hover:bg-white/5 font-medium'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          {user ? (
            <div className="pt-3 mt-2 border-t border-purple-500/20 space-y-2">
              {user.organizations.length > 1 && (
                <select
                  aria-label="Switch active organization"
                  value={user.active_organization_id ?? ''}
                  onChange={(e) => void switchOrganization(e.target.value || null)}
                  className="w-full text-xs border border-purple-500/30 rounded-lg px-3 py-2 bg-[#130A26] text-slate-100"
                >
                  <option value="">Personal Context</option>
                  {user.organizations.map((org) => (
                    <option key={org.organization_id} value={org.organization_id}>
                      {org.name} ({org.role_name})
                    </option>
                  ))}
                </select>
              )}
              <Link
                href="/dashboard"
                onClick={() => setOpen(false)}
                className={`block py-2 px-3 rounded-lg font-semibold ${
                  isRouteActive(pathname, '/dashboard')
                    ? 'bg-orange-500/20 text-orange-200 border-l-2 border-[#F97316]'
                    : 'text-purple-200 hover:bg-white/5'
                }`}
              >
                Customer Dashboard
              </Link>
              {isVendor && (
                <Link
                  href="/vendor"
                  onClick={() => setOpen(false)}
                  className={`block py-2 px-3 rounded-lg font-semibold ${
                    isRouteActive(pathname, '/vendor')
                      ? 'bg-purple-500/25 text-white border-l-2 border-[#F97316]'
                      : 'text-purple-200 hover:bg-white/5'
                  }`}
                >
                  Vendor Studio
                </Link>
              )}
              {isAdmin && (
                <a
                  href={APP_CONSTANTS.ADMIN_APP_URL}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => setOpen(false)}
                  className="block py-2 px-3 rounded-lg font-semibold text-amber-200 bg-amber-500/15 border border-amber-400/25"
                >
                  Admin Panel
                </a>
              )}
              <button
                type="button"
                onClick={async () => {
                  await logout();
                  setOpen(false);
                  router.push('/');
                }}
                className="px-3 py-1.5 text-rose-400 font-medium"
              >
                Log out
              </button>
            </div>
          ) : (
            <div className="pt-3 mt-2 border-t border-purple-500/20 grid grid-cols-2 gap-3">
              <Link
                href="/login"
                onClick={() => setOpen(false)}
                className={`text-center px-4 py-2.5 rounded-xl border font-medium ${
                  isRouteActive(pathname, '/login')
                    ? 'border-orange-400/60 bg-white/10 text-white'
                    : 'border-purple-500/35 text-slate-200'
                }`}
              >
                Sign In
              </Link>
              <Link
                href="/register"
                onClick={() => setOpen(false)}
                className="text-center px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#F97316] text-white font-semibold"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
