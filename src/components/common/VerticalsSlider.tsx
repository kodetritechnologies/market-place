'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, MapPin } from 'lucide-react';
import { resolveCategoryImage } from '@/constants/verticalImages';

const INITIAL_LOCALITIES_COUNT = 8;

export function VerticalsSlider({
  categories,
  localities,
}: {
  categories: any[];
  localities: any[];
}) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showAllLocalities, setShowAllLocalities] = useState(false);

  const visibleLocalities = showAllLocalities
    ? localities
    : localities.slice(0, INITIAL_LOCALITIES_COUNT);
  const hiddenLocalitiesCount = Math.max(0, localities.length - INITIAL_LOCALITIES_COUNT);

  const updateScrollState = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft < maxScroll - 4);
    setProgress(maxScroll > 0 ? Math.min(1, Math.max(0, el.scrollLeft / maxScroll)) : 1);
  }, []);

  useEffect(() => {
    updateScrollState();
    const el = trackRef.current;
    if (!el) return;
    el.addEventListener('scroll', updateScrollState, { passive: true });
    window.addEventListener('resize', updateScrollState);
    return () => {
      el.removeEventListener('scroll', updateScrollState);
      window.removeEventListener('resize', updateScrollState);
    };
  }, [categories.length, updateScrollState]);

  const scrollByDirection = (direction: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const step = Math.max(260, Math.round(el.clientWidth * 0.78));
    el.scrollBy({ left: direction * step, behavior: prefersReduced ? 'auto' : 'smooth' });
  };

  return (
    <section className="border-b border-border bg-white py-10 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        {/* Header Row + Slider Controls */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <span className="eyebrow">Browse Verticals</span>
            <h2 className="font-serif text-2xl sm:text-4xl font-normal text-ink leading-tight">
              Every craft for your <em className="italic text-marigold">gathering.</em>
            </h2>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
            <Link
              href="/categories"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-ink hover:text-marigold transition-colors"
            >
              View all ({categories.length})
              <ArrowRight className="w-4 h-4" />
            </Link>

            <div className="flex items-center gap-1.5 pl-3 border-l border-border">
              <button
                type="button"
                onClick={() => scrollByDirection(-1)}
                disabled={!canPrev}
                aria-label="Previous verticals"
                className="w-9 h-9 rounded-full border border-border bg-surface text-ink flex items-center justify-center hover:border-marigold hover:text-marigold-dark disabled:opacity-35 disabled:hover:border-border disabled:hover:text-ink transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-marigold"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollByDirection(1)}
                disabled={!canNext}
                aria-label="Next verticals"
                className="w-9 h-9 rounded-full border border-border bg-surface text-ink flex items-center justify-center hover:border-marigold hover:text-marigold-dark disabled:opacity-35 disabled:hover:border-border disabled:hover:text-ink transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-marigold"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Scroll-Snap Horizontal Slider with Edge Fade Affordance */}
        <div className="relative">
          {canPrev && (
            <div
              aria-hidden="true"
              className="hidden sm:block pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-white to-transparent z-10"
            />
          )}
          {canNext && (
            <div
              aria-hidden="true"
              className="hidden sm:block pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-white to-transparent z-10"
            />
          )}

          <div
            ref={trackRef}
            role="region"
            aria-label="Event categories slider"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight') {
                e.preventDefault();
                scrollByDirection(1);
              } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                scrollByDirection(-1);
              }
            }}
            className="flex gap-4 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-1 -mx-4 px-4 sm:mx-0 sm:px-0 focus-visible:outline-none"
          >
            {categories.map((cat) => {
              const imgSrc = resolveCategoryImage(cat.slug, cat.image_url);
              const subCount = Array.isArray(cat.subcategories) ? cat.subcategories.length : 0;

              return (
                <Link
                  key={cat._id}
                  href={`/vendors?category=${encodeURIComponent(cat.slug)}`}
                  className="group shrink-0 snap-start w-[62%] sm:w-[31%] md:w-[22.5%] lg:w-[18.8%] block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-marigold focus-visible:ring-offset-2"
                >
                  <div className="relative aspect-square rounded-2xl overflow-hidden bg-sand border border-border/70 shadow-soft transition-all duration-300 group-hover:shadow-lift group-hover:border-marigold/40">
                    <img
                      src={imgSrc}
                      alt={cat.name}
                      loading="lazy"
                      draggable={false}
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06] motion-reduce:transform-none"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/5 to-transparent opacity-70 group-hover:opacity-90 transition-opacity duration-300" />
                    <span
                      aria-hidden="true"
                      className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/95 text-ink flex items-center justify-center opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 shadow-soft"
                    >
                      <ArrowUpRight className="w-4 h-4" />
                    </span>
                    {subCount > 0 && (
                      <span className="absolute bottom-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-white/92 backdrop-blur-sm text-[10px] font-semibold text-ink tracking-wide">
                        {subCount} {subCount === 1 ? 'service' : 'services'}
                      </span>
                    )}
                  </div>
                  <div className="pt-2.5 px-0.5">
                    <h3 className="text-[13px] sm:text-sm font-semibold text-ink leading-snug group-hover:text-marigold-dark transition-colors line-clamp-1">
                      {cat.name}
                    </h3>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Slim Editorial Progress Bar */}
          {(canPrev || canNext) && (
            <div className="mt-4 h-[2px] w-full bg-sand rounded-full overflow-hidden">
              <div
                className="h-full bg-marigold rounded-full transition-all duration-200 ease-out"
                style={{ width: `${Math.max(18, Math.round(progress * 100))}%` }}
              />
            </div>
          )}
        </div>

        {/* Indore Neighborhoods — Clean Minimal Hairline Directory (Dynamic from DB) */}
        {localities.length > 0 && (
          <div className="pt-6 border-t border-border space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-marigold shrink-0" />
                <h3 className="text-sm font-semibold text-ink">Indore Neighborhoods</h3>
              </div>
              <Link
                href="/vendors?city=Indore"
                className="inline-flex items-center gap-1 text-xs font-semibold text-muted hover:text-marigold-dark transition-colors"
              >
                All Indore areas
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-8 gap-y-0">
              {visibleLocalities.map((loc) => (
                <Link
                  key={loc._id}
                  href={`/vendors?city=Indore&locality=${encodeURIComponent(loc.name)}`}
                  className="group flex items-center justify-between gap-2 py-3 border-b border-border/70 hover:border-marigold/60 transition-colors focus-visible:outline-none focus-visible:text-marigold-dark"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-ink group-hover:text-marigold-dark transition-colors truncate">
                      {loc.name}
                    </p>
                    <p className="text-[11px] text-muted leading-tight">
                      {loc.city || 'Indore'}
                    </p>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-muted/60 group-hover:text-marigold-dark group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-200 shrink-0" />
                </Link>
              ))}
            </div>

            {hiddenLocalitiesCount > 0 && (
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => setShowAllLocalities((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-marigold-dark hover:text-ink transition-colors"
                >
                  {showAllLocalities
                    ? 'Show fewer areas'
                    : `Show ${hiddenLocalitiesCount} more ${hiddenLocalitiesCount === 1 ? 'area' : 'areas'}`}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
