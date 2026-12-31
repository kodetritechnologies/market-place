'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { DEFAULT_FOOTER_GROUPS, NavigationGroup } from '@/constants/headerNav';
import { marketplaceService } from '@/services/marketplace.service';

const FOOTER_COL_SPANS = ['md:col-span-2', 'md:col-span-2', 'md:col-span-3'] as const;

function FooterLink({
  href,
  label,
  openInNewTab,
}: {
  href: string;
  label: string;
  openInNewTab?: boolean;
}) {
  const isExternal =
    href.startsWith('http://') || href.startsWith('https://') || href.startsWith('mailto:') || href.startsWith('tel:');
  const showArrow = openInNewTab || href === '/register';

  if (isExternal || openInNewTab) {
    return (
      <a
        href={href}
        target={openInNewTab && !href.startsWith('mailto:') ? '_blank' : undefined}
        rel={openInNewTab && !href.startsWith('mailto:') ? 'noreferrer' : undefined}
        className="hover:text-white transition-colors inline-flex items-center gap-1"
      >
        {label}
        {showArrow && <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />}
      </a>
    );
  }

  return (
    <Link href={href} className="hover:text-white transition-colors inline-flex items-center gap-1">
      {label}
      {showArrow && <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />}
    </Link>
  );
}

export function Footer() {
  const [columns, setColumns] = useState<NavigationGroup[]>(DEFAULT_FOOTER_GROUPS);

  useEffect(() => {
    let cancelled = false;
    const loadFooter = () => {
      Promise.all(
        DEFAULT_FOOTER_GROUPS.map((def) =>
          marketplaceService
            .getNavigation(def.slug)
            .then((res) => {
              if (!res?.is_default && res?.navigation && Array.isArray(res.items)) {
                return {
                  id: res.navigation.id,
                  name: res.navigation.name || def.name,
                  slug: res.navigation.slug || def.slug,
                  is_active: true,
                  items: res.items,
                } as NavigationGroup;
              }
              return def;
            })
            .catch(() => def)
        )
      ).then((nextCols) => {
        if (!cancelled) {
          setColumns(nextCols);
        }
      });
    };

    loadFooter();
    window.addEventListener('focus', loadFooter);
    return () => {
      cancelled = true;
      window.removeEventListener('focus', loadFooter);
    };
  }, []);

  return (
    <footer className="bg-brand-dark text-[#EFE6EA] mt-12 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-white/10">
          <div className="md:col-span-5 space-y-5">
            <img src="/images/aayojan-logo.svg" alt="Aayojan" className="h-10 w-auto block" />
            <p className="text-sm text-stone-400 leading-relaxed max-w-sm">
              India&apos;s curated event vendor marketplace. Verified professionals, itemized GST quotations, and transactional date protection — starting in Indore.
            </p>
          </div>

          {columns.map((col, idx) => (
            <div key={col.slug} className={FOOTER_COL_SPANS[idx] ?? 'md:col-span-2'}>
              <h4 className="text-[11px] uppercase tracking-[0.18em] font-semibold text-stone-500">
                {col.name}
              </h4>
              <ul className="mt-4 space-y-3 text-sm text-stone-300">
                {(col.items ?? []).map((item) => (
                  <li key={item.id}>
                    <FooterLink
                      href={item.href}
                      label={item.label}
                      openInNewTab={item.open_in_new_tab}
                    />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Monumental Editorial Wordmark */}
        <div className="pt-6 pb-2 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <p className="font-serif italic text-5xl sm:text-7xl lg:text-8xl font-normal text-white/[0.08] leading-none select-none">
            Celebrate well.
          </p>
          <div className="text-xs text-stone-500 space-y-1 sm:text-right">
            <p>&copy; {new Date().getFullYear()} Aayojan</p>
            <p>All prices in INR · GST disclosed upfront</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
