'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { marketplaceService } from '@/services/marketplace.service';
import { VendorCard } from '@/components/common/VendorCard';
import { VerticalsSlider } from '@/components/common/VerticalsSlider';
import { RevealOnScroll } from '@/components/ui/MotionPrimitives';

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
        <div className="flex gap-4 overflow-hidden">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="shrink-0 w-[62%] sm:w-[31%] md:w-[22.5%] lg:w-[18.8%] space-y-2.5">
              <div className="aspect-square rounded-2xl bg-sand" />
              <div className="h-3.5 w-3/4 rounded bg-sand" />
            </div>
          ))}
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
      {/* Scalable Editorial Photographic Verticals Slider (Dynamic from DB) */}
      <VerticalsSlider categories={categories} localities={localities} />

      {/* Warm Cream Featured Studios Band */}
      <section className="bg-sand/75 border-y border-border py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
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

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-8">
            {vendors.map((v, idx) => (
              <RevealOnScroll key={v._id} delayMs={idx * 70}>
                <VendorCard vendor={v} tone="light" />
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* Editorial Collections Split */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 sm:pt-14">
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
