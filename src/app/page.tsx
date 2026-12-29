import React from 'react';
import Link from 'next/link';
import { CalendarCheck, FileSpreadsheet, MapPin, ShieldCheck, Star } from 'lucide-react';
import { HeroSearchBar } from '@/components/common/HeroSearchBar';
import HomeClientPreview from '@/components/common/HomeClientPreview';

export default function HomePage() {
  return (
    <div className="space-y-16 pb-12">
      {/* Immersive Editorial Photography Hero */}
      <section className="relative bg-brand-dark text-white overflow-hidden">
        <img
          src="/images/hero-indore-celebration.jpg"
          alt="Luxury evening celebration courtyard in Indore"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-brand-dark/95 via-brand-dark/85 to-brand-dark/45" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-16 md:py-24 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-7 space-y-5 sm:space-y-6">
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/15 backdrop-blur-md text-amber-200 text-[11px] sm:text-xs font-semibold tracking-wide border border-white/20">
              <MapPin className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              Indore Launch Marketplace · Pan-India Ready
            </span>

            <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-bold leading-tight drop-shadow-xs">
              Book verified event pros with contract-locked terms.
            </h1>

            <p className="text-sm sm:text-lg text-stone-200 max-w-2xl leading-relaxed">
              Discover vetted photographers, decorators, caterers, and heritage venues across Vijay Nagar, AB Road, Palasia, and Super Corridor—with transparent GST pricing and double-booking protection.
            </p>

            <HeroSearchBar />

            <div className="flex flex-wrap items-center gap-4 sm:gap-5 pt-1 text-xs text-stone-200">
              <Link href="/dashboard" className="font-semibold text-amber-300 hover:underline">
                Open 9-Tab Event Planner &rarr;
              </Link>
              <Link href="/register" className="font-semibold text-white/90 hover:text-white underline-offset-4 hover:underline">
                Partner as Vendor &rarr;
              </Link>
            </div>
          </div>

          {/* Right Editorial Photography Collage */}
          <div className="lg:col-span-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="sm:col-span-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-3 flex items-center gap-3.5 shadow-xl">
                <img
                  src="/images/studios/studio-malwa-lens.jpg"
                  alt="Malwa Lens Craft Studio"
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-cover shrink-0"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-300">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 shrink-0" />
                    4.8 Verified Studio Showcase
                  </div>
                  <p className="font-serif font-semibold text-sm text-white truncate">Malwa Lens Craft Studio</p>
                  <p className="text-xs text-stone-300 truncate">Candid Photo &amp; Cinema · Starts ₹45,000</p>
                </div>
              </div>

              <div className="bg-black/45 backdrop-blur-md border border-white/15 rounded-2xl p-4 space-y-1.5">
                <ShieldCheck className="w-5 h-5 text-amber-300" />
                <h3 className="font-serif text-sm font-semibold">KYC Audited</h3>
                <p className="text-[11px] text-stone-300 leading-relaxed">
                  Unapproved profiles never enter search results.
                </p>
              </div>

              <div className="bg-black/45 backdrop-blur-md border border-white/15 rounded-2xl p-4 space-y-1.5">
                <CalendarCheck className="w-5 h-5 text-amber-300" />
                <h3 className="font-serif text-sm font-semibold">Slot Protection</h3>
                <p className="text-[11px] text-stone-300 leading-relaxed">
                  Transactional locks prevent double-booking conflicts.
                </p>
              </div>

              <div className="sm:col-span-2 bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-4 flex items-center gap-3.5">
                <FileSpreadsheet className="w-6 h-6 text-amber-300 shrink-0" />
                <div className="min-w-0">
                  <h3 className="font-serif text-sm font-semibold">Consent-Protected Multi-Quote Hub</h3>
                  <p className="text-[11px] text-stone-300">
                    Compare itemized quotes cleanly without leaking phone numbers or exact venue details.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 sm:gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-marigold">Explore Marketplace</span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-ink mt-1">Browse 10 Event Verticals</h2>
            <p className="text-sm text-muted mt-1">DB-configured marketplace hierarchy across 63 specialized event services</p>
          </div>
          <Link href="/categories" className="text-sm font-semibold text-brand hover:underline shrink-0">
            All Categories &rarr;
          </Link>
        </div>

        <HomeClientPreview />
      </section>
    </div>
  );
}
