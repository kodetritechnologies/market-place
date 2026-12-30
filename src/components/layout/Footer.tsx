import React from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-brand-dark text-[#EFE6EA] mt-24 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-20 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-16 border-b border-white/10">
          <div className="md:col-span-5 space-y-5">
            <img src="/images/aayojan-logo.svg" alt="Aayojan" className="h-10 w-auto block" />
            <p className="text-sm text-stone-400 leading-relaxed max-w-sm">
              India&apos;s curated event vendor marketplace. Verified professionals, itemized GST quotations, and transactional date protection — starting in Indore.
            </p>
          </div>

          <div className="md:col-span-2">
            <h4 className="text-[11px] uppercase tracking-[0.18em] font-semibold text-stone-500">Discover</h4>
            <ul className="mt-4 space-y-3 text-sm text-stone-300">
              <li>
                <Link href="/vendors" className="hover:text-white transition-colors">
                  Explore Studios
                </Link>
              </li>
              <li>
                <Link href="/categories" className="hover:text-white transition-colors">
                  Categories
                </Link>
              </li>
              <li>
                <Link href="/guide" className="hover:text-white transition-colors">
                  Editorial Guides
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h4 className="text-[11px] uppercase tracking-[0.18em] font-semibold text-stone-500">Workspaces</h4>
            <ul className="mt-4 space-y-3 text-sm text-stone-300">
              <li>
                <Link href="/dashboard" className="hover:text-white transition-colors">
                  Event Planner
                </Link>
              </li>
              <li>
                <Link href="/vendor" className="hover:text-white transition-colors">
                  Vendor Studio
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-white transition-colors inline-flex items-center gap-1">
                  Join as Vendor
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h4 className="text-[11px] uppercase tracking-[0.18em] font-semibold text-stone-500">Trust &amp; Help</h4>
            <ul className="mt-4 space-y-3 text-sm text-stone-300">
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  Verification Standards
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Concierge Support
                </Link>
              </li>
              <li>
                <a href="mailto:support@aayojan.kodetri.com" className="hover:text-white transition-colors">
                  support@aayojan.kodetri.com
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Monumental Editorial Wordmark */}
        <div className="py-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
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
