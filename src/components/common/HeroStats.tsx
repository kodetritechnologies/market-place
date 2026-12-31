'use client';

import React, { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import { marketplaceService } from '@/services/marketplace.service';

export interface LiveHeroMetrics {
  verticals: number;
  services: number;
  avgRating: string;
  verifiedCount: number;
}

const DEFAULT_METRICS: LiveHeroMetrics = {
  verticals: 10,
  services: 63,
  avgRating: '4.8',
  verifiedCount: 0,
};

function useHeroMetrics(): LiveHeroMetrics {
  const [metrics, setMetrics] = useState<LiveHeroMetrics>(DEFAULT_METRICS);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      marketplaceService.getCategories(),
      marketplaceService.searchVendors({ limit: 50, sort: 'featured' }),
    ])
      .then(([catRes, vendorRes]) => {
        if (cancelled) return;
        const cats = Array.isArray(catRes?.categories) ? catRes.categories : [];
        const verticals = cats.length || DEFAULT_METRICS.verticals;
        const services =
          cats.reduce(
            (sum: number, c: any) =>
              sum + (Array.isArray(c?.subcategories) ? c.subcategories.length : 0),
            0
          ) || DEFAULT_METRICS.services;

        const vendors = Array.isArray(vendorRes?.items) ? vendorRes.items : [];
        const rated = vendors.filter((v: any) => Number(v?.average_rating) > 0);
        const avgRating =
          rated.length > 0
            ? (
                rated.reduce((sum: number, v: any) => sum + Number(v.average_rating), 0) /
                rated.length
              ).toFixed(1)
            : DEFAULT_METRICS.avgRating;
        const verifiedCount = Number(vendorRes?.pagination?.total) || vendors.length;

        setMetrics({ verticals, services, avgRating, verifiedCount });
      })
      .catch(() => {
        // Keep graceful defaults
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return metrics;
}

export function HeroStatsStrip() {
  const m = useHeroMetrics();

  return (
    <div className="flex flex-wrap items-center gap-x-8 gap-y-3 pt-4 border-t border-border/80 text-xs text-muted">
      <div>
        <span className="font-serif text-xl sm:text-2xl font-medium text-ink block tabular-nums leading-tight">
          {m.verticals}
        </span>
        Event verticals
      </div>
      <div>
        <span className="font-serif text-xl sm:text-2xl font-medium text-ink block tabular-nums leading-tight">
          {m.services}
        </span>
        Specialized services
      </div>
      <div>
        <span className="font-serif text-xl sm:text-2xl font-medium text-ink block tabular-nums leading-tight">
          100%
        </span>
        {m.verifiedCount > 0 ? `${m.verifiedCount} KYC-audited studios` : 'KYC-audited studios'}
      </div>
    </div>
  );
}

export function HeroRatingBadge() {
  const m = useHeroMetrics();

  return (
    <div className="absolute inset-x-3 bottom-3 sm:inset-x-4 sm:bottom-4 bg-white/95 backdrop-blur-md rounded-2xl p-3 sm:p-3.5 shadow-soft flex items-center justify-between gap-2 animate-float-soft border border-white/60">
      <div className="min-w-0">
        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-marigold">Indore Launch</p>
        <p className="font-serif text-sm font-semibold text-ink truncate">
          {m.verifiedCount > 0 ? `${m.verifiedCount} Verified Studios` : 'Curated Celebrations'}
        </p>
      </div>
      <span className="inline-flex items-center gap-1 text-xs font-bold text-ink shrink-0 tabular-nums px-2 py-1 rounded-full bg-gold-soft/70">
        <Star className="w-3.5 h-3.5 fill-marigold text-marigold" />
        {m.avgRating}
      </span>
    </div>
  );
}
