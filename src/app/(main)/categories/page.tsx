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
import { BrandBanner } from '@/components/ui/BrandBanner';

const CATEGORY_ICONS: Record<string, { icon: React.ComponentType<{ className?: string }>; tone: string }> = {
  'event-management': { icon: CalendarCheck, tone: 'bg-marigold-soft text-marigold-dark border-marigold/20' },
  'photography-videography': { icon: Camera, tone: 'bg-gold-soft text-[#925E0A] border-gold/25' },
  'music-entertainment': { icon: Music, tone: 'bg-marigold-soft text-marigold-dark border-marigold/20' },
  'decoration-design': { icon: Sparkles, tone: 'bg-gold-soft text-[#925E0A] border-gold/25' },
  'food-catering': { icon: Utensils, tone: 'bg-marigold-soft text-marigold-dark border-marigold/20' },
  'beauty-personal-services': { icon: Palette, tone: 'bg-gold-soft text-[#925E0A] border-gold/25' },
  'venue-accommodation': { icon: Building2, tone: 'bg-verified-soft text-verified border-verified/20' },
  'sound-lighting-equipment': { icon: Speaker, tone: 'bg-sand text-brand border-border' },
  transportation: { icon: Car, tone: 'bg-sand text-brand border-border' },
  'other-event-services': { icon: Package, tone: 'bg-sand text-brand border-border' },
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
      <BrandBanner
        eyebrow="Marketplace Taxonomy"
        title="Event Category Directory"
        subtitle="10 primary verticals spanning 63 specialized vendor capabilities across Indore and nationwide celebrations."
        ctaLabel="Explore All Studios"
        ctaHref="/vendors"
        imageSrc="/images/studios/studio-malwa-heritage.jpg"
        imageAlt="Heritage Lawn and Event Venue"
      />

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
              tone: 'bg-orange-50 text-orange-700 border-orange-200',
            };
            const IconComp = meta.icon;
            return (
              <div
                key={cat._id}
                className="group hover-lift bg-surface border border-border rounded-2xl p-6 sm:p-7 space-y-5 shadow-soft hover:border-marigold/40 hover:shadow-lift"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center shrink-0 ${meta.tone}`}>
                      <IconComp className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="font-serif text-2xl font-medium text-ink leading-snug">{cat.name}</h2>
                      <p className="text-xs text-muted mt-1 leading-relaxed">{cat.description}</p>
                    </div>
                  </div>
                  <Link
                    href={`/vendors?category=${encodeURIComponent(cat.slug)}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:text-marigold shrink-0 pt-1 transition-colors"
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
                      className="px-3 py-1.5 rounded-full bg-surface-elevated border border-border text-xs font-medium text-ink hover:bg-brand hover:text-white hover:border-brand transition-colors"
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
