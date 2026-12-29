'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { BadgeCheck, Clock, MapPin, Sparkles, Star } from 'lucide-react';
import { formatINR, resolveMediaUrl, resolveStudioFallbackUrl } from '@/lib/format';
import { StudioMonogram } from '@/components/ui/UiPrimitives';

export function VendorCard({ vendor, view = 'grid' }: { vendor: any; view?: 'grid' | 'list' }) {
  const firstPortfolioMedia = vendor.portfolio_preview?.[0]?.media_assets?.[0]?.url;
  const primaryUrl = resolveMediaUrl(vendor.cover_image || firstPortfolioMedia);
  const mirrorUrl = resolveStudioFallbackUrl(vendor.slug);
  const [imgSrc, setImgSrc] = useState(primaryUrl || mirrorUrl);
  const [imgFailed, setImgFailed] = useState(false);
  const serviceSummary = vendor.services?.slice(0, 2).map((s: any) => s.title).join(' · ');

  return (
    <Link
      href={`/vendors/${vendor.slug || vendor._id}`}
      className={`group bg-surface border border-border rounded-2xl overflow-hidden hover:border-brand/40 hover:shadow-lg transition-all duration-300 ${
        view === 'list' ? 'flex flex-col sm:flex-row' : 'flex flex-col'
      }`}
    >
      <div
        className={`relative bg-sand flex items-center justify-center overflow-hidden ${
          view === 'list' ? 'sm:w-72 h-52 sm:h-auto shrink-0' : 'h-56 w-full'
        }`}
      >
        {imgSrc && !imgFailed ? (
          <>
            <img
              src={imgSrc}
              alt={vendor.display_name}
              onError={() => {
                if (mirrorUrl && imgSrc !== mirrorUrl) {
                  setImgSrc(mirrorUrl);
                } else {
                  setImgFailed(true);
                }
              }}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent pointer-events-none" />
          </>
        ) : (
          <div className="flex flex-col items-center gap-2 text-center px-4">
            <StudioMonogram name={vendor.display_name} size="lg" />
            <span className="text-xs text-muted">Vendor Studio Profile</span>
          </div>
        )}

        {vendor.is_featured && (
          <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-100/95 backdrop-blur text-amber-950 border border-amber-300 shadow-xs">
            <Sparkles className="w-3 h-3" />
            Sponsored
          </span>
        )}
        {vendor.verification_status === 'approved' && (
          <span className="absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/95 backdrop-blur text-emerald-800 border border-emerald-200 shadow-xs">
            <BadgeCheck className="w-3.5 h-3.5 text-emerald-600" />
            Verified
          </span>
        )}

        {imgSrc && !imgFailed && (
          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] text-white/95 font-medium pointer-events-none">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-black/40 backdrop-blur-xs">
              <MapPin className="w-3 h-3 text-amber-300" />
              {vendor.primary_city_name || 'Indore'}
            </span>
            {vendor.response_metrics?.avg_response_minutes && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-black/40 backdrop-blur-xs">
                <Clock className="w-3 h-3 text-amber-300" />
                ~{vendor.response_metrics.avg_response_minutes}m reply
              </span>
            )}
          </div>
        )}
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-serif text-lg font-semibold text-ink group-hover:text-brand line-clamp-1">
              {vendor.display_name}
            </h3>
            <div className="inline-flex items-center gap-1 text-xs font-semibold bg-amber-50 text-amber-900 px-2.5 py-0.5 rounded-full border border-amber-200/70 shrink-0">
              <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              {vendor.average_rating > 0 ? vendor.average_rating.toFixed(1) : 'New'}
              {vendor.rating_count > 0 ? ` (${vendor.rating_count})` : ''}
            </div>
          </div>

          <p className="mt-1 flex items-center gap-1 text-xs text-muted">
            <MapPin className="w-3.5 h-3.5 text-marigold shrink-0" />
            {vendor.primary_city_name || 'Indore'}
            {vendor.experience_years ? ` · ${vendor.experience_years}+ yrs exp` : ''}
          </p>

          <p className="mt-2 text-sm text-muted line-clamp-2">{vendor.description}</p>
          {serviceSummary && <p className="mt-2 text-xs font-medium text-brand/90">{serviceSummary}</p>}
        </div>

        <div className="pt-3 border-t border-border/70 flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-[11px] uppercase tracking-wide text-muted block">Starting at</span>
            <span className="text-base font-bold text-ink">{formatINR(vendor.starting_price_paise)}</span>
          </div>
          <span className="px-3 py-1.5 rounded-xl bg-canvas group-hover:bg-brand group-hover:text-white text-xs font-semibold text-brand transition-colors shrink-0">
            View Portfolio &rarr;
          </span>
        </div>
      </div>
    </Link>
  );
}
