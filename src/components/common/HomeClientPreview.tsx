'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Building2,
  CalendarCheck,
  Camera,
  Car,
  MapPin,
  Music,
  Package,
  Palette,
  Sparkles,
  Speaker,
  Utensils,
} from 'lucide-react';
import { marketplaceService } from '@/services/marketplace.service';
import { VendorCard } from '@/components/common/VendorCard';

const CATEGORY_ICON_MAP: Record<string, { icon: React.ComponentType<{ className?: string }>; tone: string }> = {
  'event-management': { icon: CalendarCheck, tone: 'bg-indigo-50 text-brand border-indigo-200/60' },
  'photography-videography': { icon: Camera, tone: 'bg-amber-50 text-amber-800 border-amber-200/70' },
  'music-entertainment': { icon: Music, tone: 'bg-purple-50 text-purple-800 border-purple-200/70' },
  'decoration-design': { icon: Sparkles, tone: 'bg-rose-50 text-rose-800 border-rose-200/70' },
  'food-catering': { icon: Utensils, tone: 'bg-orange-50 text-orange-800 border-orange-200/70' },
  'beauty-personal-services': { icon: Palette, tone: 'bg-pink-50 text-pink-800 border-pink-200/70' },
  'venue-accommodation': { icon: Building2, tone: 'bg-emerald-50 text-emerald-800 border-emerald-200/70' },
  'sound-lighting-equipment': { icon: Speaker, tone: 'bg-sky-50 text-sky-800 border-sky-200/70' },
  transportation: { icon: Car, tone: 'bg-slate-100 text-slate-800 border-slate-200' },
  'other-event-services': { icon: Package, tone: 'bg-stone-100 text-stone-800 border-stone-200' },
};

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
      <div className="space-y-8 animate-pulse">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {Array.from({ length: 10 }).map((_, idx) => (
            <div key={idx} className="h-28 rounded-2xl bg-sand" />
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div key={idx} className="h-80 rounded-2xl bg-sand" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-14">
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3.5">
        {categories.map((cat) => {
          const meta = CATEGORY_ICON_MAP[cat.slug] ?? {
            icon: Sparkles,
            tone: 'bg-indigo-50 text-brand border-indigo-200/60',
          };
          const IconComponent = meta.icon;
          return (
            <Link
              key={cat._id}
              href={`/vendors?category=${encodeURIComponent(cat.slug)}`}
              className="group bg-surface border border-border rounded-2xl p-4 hover:border-brand/50 hover:shadow-md hover:-translate-y-0.5 transition-all flex flex-col justify-between gap-3"
            >
              <div className={`w-10 h-10 rounded-xl border flex items-center justify-center ${meta.tone}`}>
                <IconComponent className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif font-semibold text-base text-ink group-hover:text-brand leading-snug">
                  {cat.name}
                </h3>
                <p className="text-xs text-muted mt-1">{cat.subcategories?.length ?? 0} specialties</p>
              </div>
            </Link>
          );
        })}
      </div>

      {localities.length > 0 && (
        <div className="bg-gradient-to-r from-sand via-amber-50/60 to-sand border border-border rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-marigold-soft text-marigold-dark flex items-center justify-center shrink-0">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif text-xl font-semibold text-ink">Indore Launch Corridors</h3>
              <p className="text-xs text-muted mt-0.5">Pinpoint verified studios &amp; zero-surcharge neighborhoods across the city</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {localities.map((loc) => (
              <Link
                key={loc._id}
                href={`/vendors?city=Indore&locality=${encodeURIComponent(loc.name)}`}
                className="px-3.5 py-1.5 rounded-full bg-surface border border-border text-xs font-semibold text-ink hover:border-brand hover:text-brand shadow-2xs transition-colors"
              >
                {loc.name}
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 sm:gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-marigold">Curated Showcase</span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-ink mt-1">Featured &amp; Verified Studios</h2>
            <p className="text-sm text-muted mt-1">Only KYC-verified vendors with authentic work appear on Sarthak</p>
          </div>
          <Link href="/vendors" className="text-sm font-semibold text-brand hover:underline shrink-0">
            Explore Full Directory &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {vendors.map((v) => (
            <VendorCard key={v._id} vendor={v} />
          ))}
        </div>
      </div>

      {/* Inspiration Visual Showcase Split */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
        <div className="relative rounded-3xl overflow-hidden min-h-[280px] group border border-border">
          <img
            src="/images/studios/studio-narmada-decor.jpg"
            alt="Weddings & Social Celebrations"
            className="w-full h-full object-cover absolute inset-0 group-hover:scale-105 transition-transform duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/15" />
          <div className="relative z-10 p-7 sm:p-8 flex flex-col justify-end h-full text-white space-y-2">
            <span className="text-xs font-semibold uppercase tracking-widest text-amber-300">Weddings &amp; Celebrations</span>
            <h3 className="font-serif text-2xl sm:text-3xl font-bold">Mandap, Decor &amp; Candid Stories</h3>
            <p className="text-xs sm:text-sm text-stone-200 max-w-md">
              Build one unified celebration timeline, lock dates transactionally, and track milestone payments across photographers, decorators, and caterers.
            </p>
            <div className="pt-2">
              <Link href="/vendors?category=decoration-design" className="inline-block px-4 py-2 rounded-xl bg-marigold hover:bg-amber-600 text-xs font-semibold">
                Explore Wedding Artisans &rarr;
              </Link>
            </div>
          </div>
        </div>

        <div className="relative rounded-3xl overflow-hidden min-h-[280px] group border border-border">
          <img
            src="/images/editorial-corporate-summit.jpg"
            alt="Corporate Events & Summits"
            className="w-full h-full object-cover absolute inset-0 group-hover:scale-105 transition-transform duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-brand-dark/90 via-brand-dark/55 to-brand-dark/20" />
          <div className="relative z-10 p-7 sm:p-8 flex flex-col justify-end h-full text-white space-y-2">
            <span className="text-xs font-semibold uppercase tracking-widest text-amber-300">Corporate &amp; Summits</span>
            <h3 className="font-serif text-2xl sm:text-3xl font-bold">Conferences, Galas &amp; AV Production</h3>
            <p className="text-xs sm:text-sm text-indigo-100 max-w-md">
              Create an organization workspace, compare itemized GST quotations side-by-side, and collaborate seamlessly with procurement teammates.
            </p>
            <div className="pt-2">
              <Link href="/vendors?category=sound-lighting-equipment" className="inline-block px-4 py-2 rounded-xl bg-white text-brand hover:bg-indigo-50 text-xs font-semibold">
                Browse Production Teams &rarr;
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
