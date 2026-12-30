'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Calendar, LogOut, Menu, ShieldCheck, Store, User, X } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { APP_CONSTANTS } from '@/constants/navigation';

const NAV_ITEMS = [
  { href: '/vendors', label: 'Explore Studios' },
  { href: '/categories', label: 'Categories' },
  { href: '/guide', label: 'Editorial' },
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

  const isVendor =
    user?.vendor_profile || user?.active_org_role?.includes('vendor') || user?.active_org_role === 'company_owner';
  const isAdmin = user?.platform_role === 'super_admin' || user?.platform_role === 'platform_ops';

  return (
    <header className="sticky top-0 z-40 bg-[#FFFCF8]/95 backdrop-blur-xl border-b border-border text-ink">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-[72px] flex items-center justify-between gap-4">
        {/* Minimal Editorial Brand Lockup */}
        <Link
          href="/"
          className="flex items-center gap-2.5 group shrink-0"
          aria-current={pathname === '/' ? 'page' : undefined}
        >
          <img
            src="/images/aayojan-mark.svg"
            alt="AAYOJAN"
            className="w-8 h-8 rounded-lg object-cover shadow-soft transition-transform duration-200 group-hover:scale-105"
          />
          <span className="font-serif text-[22px] font-bold tracking-tight text-ink leading-none">
            AAYOJAN<span className="text-marigold">.</span>
          </span>
          <span className="hidden lg:inline-flex items-center text-[10px] font-semibold uppercase tracking-[0.14em] px-2 py-0.5 rounded-full bg-sand text-muted ml-1">
            Indore
          </span>
        </Link>

        {/* Centered Editorial Nav */}
        <nav aria-label="Main navigation" className="hidden md:flex items-center gap-1 text-[13px] font-medium">
          {NAV_ITEMS.map((item) => {
            const active = isRouteActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`px-3.5 py-2 rounded-full transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-sand text-ink font-semibold'
                    : 'text-muted hover:text-ink hover:bg-sand/50'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Account & Actions */}
        <div className="hidden md:flex items-center gap-2.5 shrink-0">
          {user ? (
            <>
              {user.organizations.length > 1 && (
                <select
                  aria-label="Switch active organization"
                  value={user.active_organization_id ?? ''}
                  onChange={(e) => void switchOrganization(e.target.value || null)}
                  className="text-xs border border-border rounded-full px-3 py-1.5 bg-sand/60 text-ink focus:outline-none focus:border-ink"
                >
                  <option value="">Personal</option>
                  {user.organizations.map((org) => (
                    <option key={org.organization_id} value={org.organization_id}>
                      {org.name} ({org.role_name})
                    </option>
                  ))}
                </select>
              )}

              <Link
                href="/dashboard"
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold transition-colors border ${
                  isRouteActive(pathname, '/dashboard')
                    ? 'bg-ink text-white border-ink'
                    : 'bg-surface text-ink border-border hover:border-ink/40'
                }`}
              >
                <Calendar className="w-3.5 h-3.5" />
                Events
              </Link>

              {isVendor && (
                <Link
                  href="/vendor"
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold transition-colors ${
                    isRouteActive(pathname, '/vendor')
                      ? 'bg-marigold text-white'
                      : 'bg-marigold-soft text-marigold-dark hover:bg-marigold hover:text-white'
                  }`}
                >
                  <Store className="w-3.5 h-3.5" />
                  Studio
                </Link>
              )}

              {isAdmin && (
                <a
                  href={APP_CONSTANTS.ADMIN_APP_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-semibold bg-sand text-ink hover:bg-ink hover:text-white transition-colors"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Admin
                </a>
              )}

              <div className="flex items-center gap-2 pl-2.5 ml-1 border-l border-border">
                <span className="text-xs font-medium text-ink max-w-[110px] truncate flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-muted shrink-0" />
                  {user.full_name}
                </span>
                <button
                  type="button"
                  onClick={async () => {
                    await logout();
                    router.push('/');
                  }}
                  title="Log out"
                  aria-label="Log out"
                  className="p-1.5 rounded-full text-muted hover:text-rose-600 hover:bg-rose-50 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="text-[13px] font-medium px-4 py-2 rounded-full text-ink hover:bg-sand/70 transition-colors"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="text-[13px] font-semibold px-5 py-2.5 rounded-full bg-marigold text-white hover:bg-marigold-dark transition-colors"
              >
                List Your Studio
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          className="md:hidden p-2 rounded-full border border-border text-ink hover:bg-sand/60 transition-colors"
          onClick={() => setOpen((o) => !o)}
          aria-label="Toggle navigation"
          aria-expanded={open}
        >
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {open && (
        <div className="md:hidden border-t border-border bg-white px-4 py-5 space-y-1 text-sm shadow-lift">
          {NAV_ITEMS.map((item) => {
            const active = isRouteActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`block py-2.5 px-4 rounded-xl transition-colors ${
                  active ? 'bg-sand text-ink font-semibold' : 'text-muted hover:text-ink hover:bg-sand/50 font-medium'
                }`}
              >
                {item.label}
              </Link>
            );
          })}

          {user ? (
            <div className="pt-3 mt-3 border-t border-border space-y-2">
              <Link
                href="/dashboard"
                onClick={() => setOpen(false)}
                className="block py-2.5 px-4 rounded-xl font-semibold text-ink hover:bg-sand/50"
              >
                Customer Dashboard
              </Link>
              {isVendor && (
                <Link
                  href="/vendor"
                  onClick={() => setOpen(false)}
                  className="block py-2.5 px-4 rounded-xl font-semibold text-marigold-dark hover:bg-marigold-soft"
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
                  className="block py-2.5 px-4 rounded-xl font-semibold text-ink bg-sand"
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
                className="px-4 py-2 text-rose-600 font-medium"
              >
                Log out
              </button>
            </div>
          ) : (
            <div className="pt-4 mt-3 border-t border-border grid grid-cols-2 gap-3">
              <Link
                href="/login"
                onClick={() => setOpen(false)}
                className="text-center px-4 py-2.5 rounded-full border border-border text-ink font-semibold"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                onClick={() => setOpen(false)}
                className="text-center px-4 py-2.5 rounded-full bg-ink text-white font-semibold"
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
