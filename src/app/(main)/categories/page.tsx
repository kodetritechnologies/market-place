'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Building2,
  CalendarCheck,
  Camera,
  Car,
  Music,
  Package,
  Palette,
  Sparkles,
  Speaker,
  Utensils,
} from 'lucide-react';
import { marketplaceService } from '@/services/marketplace.service';

const CATEGORY_ICONS: Record<string, { icon: React.ComponentType<{ className?: string }>; tone: string }> = {
  'event-management': { icon: CalendarCheck, tone: 'bg-indigo-50 text-brand border-indigo-200/70' },
  'photography-videography': { icon: Camera, tone: 'bg-amber-50 text-amber-800 border-amber-200/70' },
  'music-entertainment': { icon: Music, tone: 'bg-purple-50 text-purple-900 border-purple-200/70' },
  'decoration-design': { icon: Sparkles, tone: 'bg-rose-50 text-rose-800 border-rose-200/70' },
  'food-catering': { icon: Utensils, tone: 'bg-orange-50 text-orange-900 border-orange-200/70' },
  'beauty-personal-services': { icon: Palette, tone: 'bg-pink-50 text-pink-800 border-pink-200/70' },
  'venue-accommodation': { icon: Building2, tone: 'bg-emerald-50 text-emerald-900 border-emerald-200/70' },
  'sound-lighting-equipment': { icon: Speaker, tone: 'bg-sky-50 text-sky-900 border-sky-200/70' },
  transportation: { icon: Car, tone: 'bg-slate-100 text-slate-800 border-slate-200' },
  'other-event-services': { icon: Package, tone: 'bg-sand text-ink border-border' },
};

export default function CategoriesPage() {
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    marketplaceService
      .getCategories()
      .then((res) => setCategories(res.categories ?? []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-12 space-y-10">
      <div className="relative rounded-3xl overflow-hidden bg-brand-dark text-white p-8 sm:p-12 shadow-soft">
        <img
          src="/images/studios/studio-malwa-heritage.jpg"
          alt="Heritage Lawn and Event Venue"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div
          className="absolute inset-0"
          style={{
            background: 'linear-gradient(100deg, rgba(17,12,33,0.92) 0%, rgba(17,12,33,0.72) 55%, rgba(17,12,33,0.45) 100%)',
          }}
        />
        <div className="relative z-10 max-w-2xl space-y-3">
          <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-amber-300">
            Marketplace Taxonomy
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold leading-tight">Event Category Directory</h1>
          <p className="text-sm sm:text-base text-stone-200 leading-relaxed">
            10 primary verticals spanning 63 specialized vendor capabilities across Indore and nationwide celebrations.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-pulse">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-44 rounded-2xl bg-sand" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {categories.map((cat) => {
            const meta = CATEGORY_ICONS[cat.slug] ?? {
              icon: Sparkles,
              tone: 'bg-indigo-50 text-brand border-indigo-200/70',
            };
            const IconComp = meta.icon;
            return (
              <div
                key={cat._id}
                className="bg-surface border border-border/90 rounded-2xl p-6 sm:p-7 space-y-5 shadow-soft hover:border-brand/30 hover:shadow-lift transition-all duration-300"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <div className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 ${meta.tone}`}>
                      <IconComp className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="font-serif text-2xl font-bold text-ink leading-snug">{cat.name}</h2>
                      <p className="text-xs text-muted mt-1 leading-relaxed">{cat.description}</p>
                    </div>
                  </div>
                  <Link
                    href={`/vendors?category=${encodeURIComponent(cat.slug)}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:text-marigold-dark shrink-0 pt-1 transition-colors"
                  >
                    Browse
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
                <div className="flex flex-wrap gap-2">
                  {cat.subcategories?.map((sub: any) => (
                    <Link
                      key={sub._id}
                      href={`/vendors?subcategory=${encodeURIComponent(sub.slug)}`}
                      className="px-3 py-1.5 rounded-full bg-canvas border border-border text-xs font-medium text-ink hover:bg-brand hover:text-white hover:border-brand transition-colors"
                    >
                      {sub.name}
                    </Link>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
