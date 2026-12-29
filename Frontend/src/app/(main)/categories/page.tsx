'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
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

const CATEGORY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  'event-management': CalendarCheck,
  'photography-videography': Camera,
  'music-entertainment': Music,
  'decoration-design': Sparkles,
  'food-catering': Utensils,
  'beauty-personal-services': Palette,
  'venue-accommodation': Building2,
  'sound-lighting-equipment': Speaker,
  transportation: Car,
  'other-event-services': Package,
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="relative rounded-3xl overflow-hidden bg-brand-dark text-white p-8 sm:p-10">
        <img
          src="/images/studios/studio-malwa-heritage.jpg"
          alt="Heritage Lawn and Event Venue"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div className="relative z-10 max-w-2xl space-y-2">
          <span className="text-xs font-semibold uppercase tracking-widest text-amber-300">Marketplace Taxonomy</span>
          <h1 className="font-serif text-4xl font-bold">Event Category Directory</h1>
          <p className="text-sm text-stone-200">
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
            const IconComp = CATEGORY_ICONS[cat.slug] ?? Sparkles;
            return (
              <div key={cat._id} className="bg-surface border border-border rounded-2xl p-6 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 text-brand border border-indigo-200/70 flex items-center justify-center shrink-0">
                      <IconComp className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="font-serif text-2xl font-bold text-ink">{cat.name}</h2>
                      <p className="text-xs text-muted mt-1">{cat.description}</p>
                    </div>
                  </div>
                  <Link
                    href={`/vendors?category=${encodeURIComponent(cat.slug)}`}
                    className="text-xs font-semibold text-brand shrink-0 hover:underline"
                  >
                    Browse Vendors &rarr;
                  </Link>
                </div>
                <div className="flex flex-wrap gap-2">
                  {cat.subcategories?.map((sub: any) => (
                    <Link
                      key={sub._id}
                      href={`/vendors?subcategory=${encodeURIComponent(sub.slug)}`}
                      className="px-3 py-1.5 rounded-full bg-canvas border border-border text-xs font-medium text-ink hover:border-brand hover:text-brand"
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
