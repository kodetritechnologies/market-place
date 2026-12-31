import React from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { HeroSearchBar } from '@/components/common/HeroSearchBar';
import { HeroRatingBadge, HeroStatsStrip } from '@/components/common/HeroStats';
import HomeClientPreview from '@/components/common/HomeClientPreview';
import { RevealOnScroll } from '@/components/ui/MotionPrimitives';

export default function HomePage() {
  return (
    <div className="bg-canvas text-ink">
      {/* 1. Clean Warm Editorial Hero — Tightly Balanced Above the Fold */}
      <div className="bg-surface-elevated/60 border-b border-border/60">
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-7 pb-9 sm:pt-9 sm:pb-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-6 space-y-5 sm:space-y-6 animate-fade-up">
            <div className="inline-flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-marigold-dark">
              <span className="w-6 h-px bg-marigold" aria-hidden="true" />
              Indore&apos;s Curated Event Marketplace
            </div>

            <h1 className="font-serif text-[2.4rem] sm:text-5xl lg:text-[3.45rem] xl:text-[3.85rem] font-normal leading-[1.06] text-ink [text-wrap:balance]">
              Book pros who make every gathering <em className="italic text-marigold">unforgettable.</em>
            </h1>

            <p className="text-[15px] sm:text-base text-muted max-w-lg leading-relaxed">
              Hand-vetted photographers, decorators, caterers, and venues — with itemized GST quotes, private contact control, and date-lock protection.
            </p>

            <div className="pt-0.5">
              <HeroSearchBar />
            </div>

            <HeroStatsStrip />
          </div>

          {/* Right: Full-Color Asymmetric Editorial Photo Collage (Mobile-Compact) */}
          <div className="lg:col-span-6 animate-soft-scale">
            <div className="grid grid-cols-12 gap-3 sm:gap-4 items-stretch max-h-[440px] sm:max-h-[520px]">
              {/* Main Tall Frame */}
              <div className="col-span-7 relative rounded-[1.75rem] sm:rounded-[2rem] overflow-hidden aspect-[4/4] sm:aspect-[4/5] bg-sand shadow-lift group">
                <img
                  src="/images/hero-indore-celebration.jpg"
                  alt="Evening wedding courtyard celebration in Indore"
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transform-none"
                />
                <HeroRatingBadge />
              </div>

              {/* Stacked Right Column */}
              <div className="col-span-5 flex flex-col gap-3 sm:gap-4 min-h-0">
                <div className="rounded-[1.5rem] sm:rounded-[2rem] overflow-hidden flex-1 bg-sand shadow-soft group min-h-0">
                  <img
                    src="/images/studios/studio-malwa-lens.jpg"
                    alt="Candid wedding photography"
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transform-none"
                  />
                </div>
                <div className="rounded-[1.5rem] sm:rounded-[2rem] overflow-hidden flex-1 bg-sand shadow-soft group min-h-0">
                  <img
                    src="/images/studios/studio-narmada-decor.jpg"
                    alt="Floral mandap and stage decor"
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transform-none"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* 2. Dynamic Sections (Verticals Slider + Localities + Featured Studios + Split Collections) */}
      <HomeClientPreview />

      {/* 3. Editorial Process — Hairline-Ruled, Zero Heavy Boxes */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-border">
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

        <div className="grid grid-cols-1 md:grid-cols-3 gap-7 pt-8">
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
          ].map((item, idx) => (
            <RevealOnScroll key={item.num} delayMs={idx * 90} className="space-y-4">
              <span className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-marigold-soft border border-marigold/25 text-marigold-dark font-serif italic text-lg font-semibold">
                {item.num}
              </span>
              <h3 className="font-serif text-2xl font-medium text-ink">{item.title}</h3>
              <p className="text-sm text-muted leading-relaxed max-w-sm">{item.desc}</p>
            </RevealOnScroll>
          ))}
        </div>
      </section>

      {/* 4. Solid Anchor Vendor CTA Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-4">
        <div className="rounded-[2rem] bg-brand text-white p-7 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center shadow-lift">
          <div className="lg:col-span-8 space-y-3">
            <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-amber-200">
              For Studios &amp; Agencies
            </span>
            <h2 className="font-serif text-3xl sm:text-5xl font-normal text-white leading-[1.08]">
              Your craft deserves a calmer way to manage bookings.
            </h2>
            <p className="text-sm sm:text-base text-white/75 max-w-xl leading-relaxed">
              Receive qualified Indore leads, lock crew calendars, send GST-ready quotations, and track milestone payouts in one workspace.
            </p>
          </div>
          <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-3">
            <Link href="/register" className="btn-accent">
              List Your Studio
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full border border-white/30 text-white text-sm font-semibold hover:bg-white/10 transition-colors"
            >
              Plan an Event
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
