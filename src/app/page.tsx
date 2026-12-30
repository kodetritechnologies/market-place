import React from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Star } from 'lucide-react';
import { HeroSearchBar } from '@/components/common/HeroSearchBar';
import HomeClientPreview from '@/components/common/HomeClientPreview';

export default function HomePage() {
  return (
    <div className="bg-canvas text-ink">
      {/* 1. Gallery-White Asymmetric Editorial Hero */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-16 sm:pt-14 sm:pb-24 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
        <div className="lg:col-span-6 space-y-7 animate-fade-up">
          <div className="inline-flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-marigold">
            <span className="w-6 h-px bg-marigold" aria-hidden="true" />
            Indore&apos;s Curated Event Marketplace
          </div>

          <h1 className="font-serif text-[2.75rem] sm:text-6xl lg:text-[4.25rem] font-normal leading-[1.03] text-ink">
            Book the pros who make every gathering <em className="italic text-marigold">unforgettable.</em>
          </h1>

          <p className="text-base sm:text-lg text-muted max-w-lg leading-relaxed">
            Hand-vetted photographers, decorators, caterers, and venues — with itemized GST quotes, private contact control, and date-lock protection.
          </p>

          <div className="pt-1">
            <HeroSearchBar />
          </div>

          <div className="flex flex-wrap items-center gap-x-8 gap-y-3 pt-3 border-t border-border/80 text-xs text-muted">
            <div>
              <span className="font-serif text-xl font-medium text-ink block tabular-nums">10</span>
              Event verticals
            </div>
            <div>
              <span className="font-serif text-xl font-medium text-ink block tabular-nums">63</span>
              Specialized services
            </div>
            <div>
              <span className="font-serif text-xl font-medium text-ink block tabular-nums">100%</span>
              KYC-audited studios
            </div>
          </div>
        </div>

        {/* Right: Full-Color Asymmetric Editorial Photo Collage */}
        <div className="lg:col-span-6 animate-fade-up-delay-1">
          <div className="grid grid-cols-12 gap-3 sm:gap-4 items-stretch">
            {/* Main Tall Frame */}
            <div className="col-span-7 relative rounded-[2rem] overflow-hidden aspect-[4/5] bg-sand shadow-lift">
              <img
                src="/images/hero-indore-celebration.jpg"
                alt="Evening wedding courtyard celebration in Indore"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-4 bottom-4 bg-white/95 backdrop-blur-md rounded-2xl p-3.5 shadow-soft flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-marigold">Indore Launch</p>
                  <p className="font-serif text-sm font-semibold text-ink truncate">Curated Celebrations</p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-ink shrink-0">
                  <Star className="w-3.5 h-3.5 fill-marigold text-marigold" />
                  4.8
                </span>
              </div>
            </div>

            {/* Stacked Right Column */}
            <div className="col-span-5 flex flex-col gap-3 sm:gap-4">
              <div className="rounded-[2rem] overflow-hidden flex-1 bg-sand shadow-soft">
                <img
                  src="/images/studios/studio-malwa-lens.jpg"
                  alt="Candid wedding photography"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="rounded-[2rem] overflow-hidden flex-1 bg-sand shadow-soft relative">
                <img
                  src="/images/studios/studio-narmada-decor.jpg"
                  alt="Floral mandap and stage decor"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Dynamic Sections (Categories + Dark Contrast Featured Studios + Split Collections) */}
      <HomeClientPreview />

      {/* 3. Editorial Process — Hairline-Ruled, Zero Heavy Boxes */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-20 sm:py-28">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-12 border-b border-border">
          <div className="max-w-xl space-y-2">
            <span className="eyebrow">The AAYOJAN Standard</span>
            <h2 className="font-serif text-3xl sm:text-5xl font-normal text-ink leading-[1.08]">
              Quietly rigorous from <em className="italic">shortlist</em> to celebration.
            </h2>
          </div>
          <Link
            href="/about"
            className="inline-flex items-center gap-2 text-sm font-semibold text-ink hover:text-marigold transition-colors shrink-0"
          >
            Read verification standards
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 pt-12">
          {[
            {
              num: '01',
              title: 'Mandatory KYC Gate',
              desc: 'Every studio completes identity, bank payout, and authentic portfolio review before appearing in public search.',
            },
            {
              num: '02',
              title: 'Consent-First Quotes',
              desc: 'Compare itemized GST quotations side by side. Your mobile number and exact venue stay hidden until you approve.',
            },
            {
              num: '03',
              title: 'Atomic Date Locks',
              desc: 'Reserve your date with transactional holds that prevent double-booking conflicts and lock your agreed contract terms.',
            },
          ].map((item) => (
            <div key={item.num} className="space-y-4">
              <span className="font-serif italic text-3xl text-marigold">{item.num}</span>
              <h3 className="font-serif text-2xl font-medium text-ink">{item.title}</h3>
              <p className="text-sm text-muted leading-relaxed max-w-sm">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Minimalist Vendor CTA Band */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-8">
        <div className="rounded-[2.25rem] bg-sand border border-border p-8 sm:p-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-3">
            <span className="eyebrow">For Studios &amp; Agencies</span>
            <h2 className="font-serif text-3xl sm:text-5xl font-normal text-ink leading-[1.08]">
              Your craft deserves a calmer way to manage bookings.
            </h2>
            <p className="text-sm sm:text-base text-muted max-w-xl leading-relaxed">
              Receive qualified Indore leads, lock crew calendars, send GST-ready quotations, and track milestone payouts in one workspace.
            </p>
          </div>
          <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-3">
            <Link href="/register" className="btn-primary">
              List Your Studio
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/dashboard" className="btn-secondary">
              Plan an Event
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
