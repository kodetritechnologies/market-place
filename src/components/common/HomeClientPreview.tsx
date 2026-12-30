'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { marketplaceService } from '@/services/marketplace.service';
import { VendorCard } from '@/components/common/VendorCard';
import { RevealOnScroll } from '@/components/ui/MotionPrimitives';

const FEATURED_CATEGORY_PHOTOS = [
  {
    slug: 'photography-videography',
    label: 'Photography & Cinema',
    image: '/images/studios/studio-malwa-lens.jpg',
    span: 'md:col-span-6 lg:col-span-6 aspect-[16/10]',
  },
  {
    slug: 'decoration-design',
    label: 'Decor & Mandap Design',
    image: '/images/studios/studio-narmada-decor.jpg',
    span: 'md:col-span-6 lg:col-span-6 aspect-[16/10]',
  },
  {
    slug: 'venue-accommodation',
    label: 'Heritage Venues',
    image: '/images/studios/studio-malwa-heritage.jpg',
    span: 'md:col-span-4 aspect-[4/3]',
  },
  {
    slug: 'food-catering',
    label: 'Culinary & Catering',
    image: '/images/studios/studio-indori-zayka.jpg',
    span: 'md:col-span-4 aspect-[4/3]',
  },
  {
    slug: 'beauty-personal-services',
    label: 'Bridal & Styling',
    image: '/images/studios/studio-nandini-bridal.jpg',
    span: 'md:col-span-4 aspect-[4/3]',
  },
];

export default function HomeClientPreview() {
  const [categories, setCategories] = useState<any[]>([]);
  const [vendors, setVendors] = useState<any[]>([]);
  const [localities, setLocalities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      marketplaceService.getCategories(),
      marketplaceService.searchVendors({ limit: 6, sort: 'featured' }),
      marketplaceService.getLocations(),
    ])
      .then(([catRes, vendorRes, locRes]) => {
        setCategories(catRes.categories ?? []);
        setVendors(vendorRes.items ?? []);
        setLocalities(locRes.launch_localities ?? []);
      })
      .catch(() => null)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10 animate-pulse py-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="h-72 rounded-3xl bg-sand" />
          <div className="h-72 rounded-3xl bg-sand" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="h-80 rounded-2xl bg-sand" />
          <div className="h-80 rounded-2xl bg-sand" />
          <div className="h-80 rounded-2xl bg-sand" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-0">
      {/* Clean Unified Category Pill Rail */}
      <section className="border-b border-border bg-white py-5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center gap-2.5 overflow-x-auto no-scrollbar">
          <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-muted shrink-0 pr-2">
            Verticals
          </span>
          {categories.map((cat) => (
            <Link
              key={cat._id}
              href={`/vendors?category=${encodeURIComponent(cat.slug)}`}
              className="px-4 py-2 rounded-full bg-surface-elevated border border-border text-xs font-medium text-ink hover:bg-brand hover:text-white hover:border-brand transition-colors whitespace-nowrap shrink-0"
            >
              {cat.name}
            </Link>
          ))}
        </div>
      </section>

      {/* Bento Photographic Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-20 sm:py-24 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <span className="eyebrow">Explore by Craft</span>
            <h2 className="font-serif text-3xl sm:text-5xl font-normal text-ink leading-[1.08]">
              Curated disciplines for every event.
            </h2>
          </div>
          <Link
            href="/categories"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink hover:text-marigold transition-colors shrink-0"
          >
            All 10 categories
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-5">
          {FEATURED_CATEGORY_PHOTOS.map((tile, idx) => (
            <RevealOnScroll key={tile.slug} delayMs={idx * 60} className={tile.span}>
              <Link
                href={`/vendors?category=${encodeURIComponent(tile.slug)}`}
                className="group relative block w-full h-full rounded-3xl overflow-hidden bg-sand hover-lift hover:shadow-lift"
              >
                <img
                  src={tile.image}
                  alt={tile.label}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-[1.05] transition-transform duration-700 ease-out"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                <div className="absolute inset-x-6 bottom-5 flex items-end justify-between gap-3 text-white">
                  <h3 className="font-serif text-xl sm:text-2xl font-medium leading-tight">{tile.label}</h3>
                  <span className="w-9 h-9 rounded-full bg-white/95 text-ink flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </div>
              </Link>
            </RevealOnScroll>
          ))}
        </div>

        {/* Indore Hubs Index */}
        {localities.length > 0 && (
          <div className="pt-8 border-t border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted shrink-0">
              Indore Neighborhoods
            </p>
            <div className="flex flex-wrap gap-x-6 gap-y-2">
              {localities.map((loc) => (
                <Link
                  key={loc._id}
                  href={`/vendors?city=Indore&locality=${encodeURIComponent(loc.name)}`}
                  className="text-sm font-medium text-ink hover:text-marigold underline-offset-4 hover:underline transition-colors"
                >
                  {loc.name}
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Warm Cream Featured Studios Band */}
      <section className="bg-sand/75 border-y border-border py-20 sm:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <span className="eyebrow">Verified Directory</span>
              <h2 className="font-serif text-3xl sm:text-5xl font-normal text-ink leading-[1.08]">
                Featured <em className="italic text-marigold">Indore</em> Studios
              </h2>
            </div>
            <Link
              href="/vendors"
              className="btn-secondary text-xs px-5 py-2.5 shrink-0"
            >
              Browse full directory
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-11">
            {vendors.map((v, idx) => (
              <RevealOnScroll key={v._id} delayMs={idx * 70}>
                <VendorCard vendor={v} tone="light" />
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* Editorial Collections Split */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-20 sm:pt-28">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Link
            href="/vendors?category=decoration-design"
            className="group relative rounded-[2rem] overflow-hidden min-h-[380px] flex flex-col justify-end p-8 sm:p-10 text-white"
          >
            <img
              src="/images/studios/studio-kabir-sangeet.jpg"
              alt="Weddings and Sangeet Nights"
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
            <div className="relative z-10 space-y-2 max-w-md">
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-amber-300">
                Weddings &amp; Sangeet
              </span>
              <h3 className="font-serif text-3xl sm:text-4xl font-normal leading-tight">
                Craft multi-day celebrations without chaos.
              </h3>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold pt-2 group-hover:translate-x-1 transition-transform">
                Explore wedding artisans
                <ArrowRight className="w-4 h-4" />
              </span>
            </div>
          </Link>

          <Link
            href="/vendors?category=sound-lighting-equipment"
            className="group relative rounded-[2rem] overflow-hidden min-h-[380px] flex flex-col justify-end p-8 sm:p-10 text-white"
          >
            <img
              src="/images/editorial-corporate-summit.jpg"
              alt="Corporate Events and Summits"
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
            <div className="relative z-10 space-y-2 max-w-md">
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-amber-300">
                Corporate &amp; Summits
              </span>
              <h3 className="font-serif text-3xl sm:text-4xl font-normal leading-tight">
                Production teams built for stage &amp; scale.
              </h3>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold pt-2 group-hover:translate-x-1 transition-transform">
                Browse AV &amp; production
                <ArrowRight className="w-4 h-4" />
              </span>
            </div>
          </Link>
        </div>
      </section>
    </div>
  );
}
