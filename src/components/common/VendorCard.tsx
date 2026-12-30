'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { BadgeCheck, Star } from 'lucide-react';
import { formatINR, resolveMediaUrl, resolveStudioFallbackUrl } from '@/lib/format';
import { StudioMonogram } from '@/components/ui/UiPrimitives';

export function VendorCard({
  vendor,
  view = 'grid',
  tone = 'light',
}: {
  vendor: any;
  view?: 'grid' | 'list';
  tone?: 'light' | 'dark';
}) {
  const firstPortfolioMedia = vendor.portfolio_preview?.[0]?.media_assets?.[0]?.url;
  const primaryUrl = resolveMediaUrl(vendor.cover_image || firstPortfolioMedia);
  const mirrorUrl = resolveStudioFallbackUrl(vendor.slug);
  const [imgSrc, setImgSrc] = useState(primaryUrl || mirrorUrl);
  const [imgFailed, setImgFailed] = useState(false);
  const serviceSummary = vendor.services?.slice(0, 2).map((s: any) => s.title).join(' · ');

  const isDark = tone === 'dark';

  return (
    <Link
      href={`/vendors/${vendor.slug || vendor._id}`}
      className={`group transition-all duration-300 ${
        view === 'list' ? 'flex flex-col sm:flex-row gap-5 items-stretch' : 'flex flex-col gap-3.5'
      }`}
    >
      {/* Pure Photography-First Frame (Airbnb / Gallery Style) */}
      <div
        className={`relative rounded-2xl overflow-hidden flex items-center justify-center shrink-0 ${
          isDark ? 'bg-white/5' : 'bg-sand'
        } ${view === 'list' ? 'sm:w-80 aspect-[4/3]' : 'aspect-[4/3] w-full'}`}
      >
        {imgSrc && !imgFailed ? (
          <img
            src={imgSrc}
            alt={vendor.display_name}
            loading="lazy"
            onError={() => {
              if (mirrorUrl && imgSrc !== mirrorUrl) {
                setImgSrc(mirrorUrl);
              } else {
                setImgFailed(true);
              }
            }}
            className="w-full h-full object-cover group-hover:scale-[1.05] transition-transform duration-700 ease-out"
          />
        ) : (
          <StudioMonogram name={vendor.display_name} size="lg" />
        )}

        {/* Single quiet corner pill */}
        {vendor.verification_status === 'approved' && (
          <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/95 backdrop-blur-sm text-ink shadow-soft">
            <BadgeCheck className="w-3.5 h-3.5 text-verified" />
            Verified
          </span>
        )}
        {vendor.is_featured && (
          <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-marigold text-white shadow-soft">
            Featured
          </span>
        )}
      </div>

      {/* Minimal Gallery Caption Beneath Photo */}
      <div className={`flex-1 flex flex-col justify-between gap-2 ${view === 'list' ? 'py-1' : 'px-0.5'}`}>
        <div className="space-y-1">
          <div className="flex items-start justify-between gap-3">
            <h3
              className={`font-serif text-[19px] font-medium leading-snug line-clamp-1 group-hover:underline underline-offset-4 decoration-1 ${
                isDark ? 'text-white' : 'text-ink'
              }`}
            >
              {vendor.display_name}
            </h3>
            <span
              className={`inline-flex items-center gap-1 text-xs font-semibold shrink-0 pt-1 tabular-nums ${
                isDark ? 'text-stone-200' : 'text-ink'
              }`}
            >
              <Star className={`w-3.5 h-3.5 ${isDark ? 'fill-amber-400 text-amber-400' : 'fill-ink text-ink'}`} />
              {vendor.average_rating > 0 ? vendor.average_rating.toFixed(1) : 'New'}
            </span>
          </div>

          <p className={`text-xs ${isDark ? 'text-stone-400' : 'text-muted'}`}>
            {vendor.primary_city_name || 'Indore'}
            {vendor.experience_years ? ` · ${vendor.experience_years}+ yrs exp` : ''}
          </p>

          {(view === 'list' || serviceSummary) && (
            <p className={`text-xs line-clamp-1 ${isDark ? 'text-stone-300/80' : 'text-muted'}`}>
              {view === 'list' ? vendor.description : serviceSummary}
            </p>
          )}
        </div>

        <p className={`text-sm pt-1 tabular-nums ${isDark ? 'text-stone-300' : 'text-muted'}`}>
          From{' '}
          <span className={`font-semibold ${isDark ? 'text-white' : 'text-ink'}`}>
            {formatINR(vendor.starting_price_paise)}
          </span>
        </p>
      </div>
    </Link>
  );
}
