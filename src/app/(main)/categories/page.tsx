'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Search, X } from 'lucide-react';
import { marketplaceService } from '@/services/marketplace.service';
import { BrandBanner } from '@/components/ui/BrandBanner';
import { EmptyState } from '@/components/common/EmptyState';
import { Pagination } from '@/components/ui/Pagination';
import { RevealOnScroll } from '@/components/ui/MotionPrimitives';
import { resolveCategoryImage } from '@/constants/verticalImages';
import { normalizePagination } from '@/lib/pagination';

const CATEGORIES_PAGE_SIZE = 6;

export default function CategoriesPage() {
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    marketplaceService
      .getCategories()
      .then((res) => setCategories(res.categories ?? []))
      .finally(() => setLoading(false));
  }, []);

  const totalServices = useMemo(
    () =>
      categories.reduce(
        (sum, c) => sum + (Array.isArray(c.subcategories) ? c.subcategories.length : 0),
        0
      ),
    [categories]
  );

  const filteredCategories = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter((cat) => {
      if (cat.name?.toLowerCase().includes(q) || cat.description?.toLowerCase().includes(q)) {
        return true;
      }
      return (cat.subcategories ?? []).some((s: any) => s.name?.toLowerCase().includes(q));
    });
  }, [categories, query]);

  useEffect(() => {
    setPage(1);
  }, [query]);

  const pagination = useMemo(
    () =>
      normalizePagination(
        {
          page,
          limit: CATEGORIES_PAGE_SIZE,
          total: filteredCategories.length,
        },
        CATEGORIES_PAGE_SIZE
      ),
    [page, filteredCategories.length]
  );

  const paginatedCategories = useMemo(() => {
    const start = (pagination.page - 1) * pagination.limit;
    return filteredCategories.slice(start, start + pagination.limit);
  }, [filteredCategories, pagination.page, pagination.limit]);

  const handlePageChange = (nextPage: number) => {
    setPage(nextPage);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div>
      {/* Full-Width Edge-to-Edge Editorial Banner */}
      <BrandBanner
        fullWidth
        eyebrow="Event Directory"
        title="Browse Every Category"
        subtitle={
          !loading && categories.length > 0
            ? `${categories.length} verticals and ${totalServices} specialized services across Indore.`
            : 'Explore every craft and specialized service for weddings, summits & celebrations.'
        }
        ctaLabel="Explore All Studios"
        ctaHref="/vendors"
        imageSrc="/images/studios/studio-malwa-heritage.jpg"
        imageAlt="Heritage Lawn and Event Venue"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Compact Search & Quick Jump Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search category or service (e.g. drone, mehndi)..."
              aria-label="Search categories and services"
              className="w-full h-11 pl-10 pr-9 rounded-full border border-border bg-surface text-sm text-ink placeholder:text-muted/80 shadow-soft focus:outline-none focus:border-marigold"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-muted hover:text-ink hover:bg-sand"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {!loading && (
            <p className="text-xs font-medium text-muted tabular-nums shrink-0">
              {filteredCategories.length} {filteredCategories.length === 1 ? 'vertical' : 'verticals'}
              {query ? ' matching' : ` · ${totalServices} services`}
            </p>
          )}
        </div>

        {/* Category Cards Grid */}
        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-pulse">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-56 rounded-2xl bg-sand" />
            ))}
          </div>
        ) : filteredCategories.length === 0 ? (
          <EmptyState
            title="No matching categories found"
            description="Try searching with a different keyword like photography, catering, or venue."
          />
        ) : (
          <div className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {paginatedCategories.map((cat, idx) => {
              const imgSrc = resolveCategoryImage(cat.slug, cat.image_url);
              const subs = Array.isArray(cat.subcategories) ? cat.subcategories : [];
              const qLower = query.trim().toLowerCase();

              return (
                <RevealOnScroll key={cat._id} delayMs={Math.min(idx * 45, 220)}>
                  <article className="group h-full bg-surface border border-border rounded-2xl overflow-hidden shadow-soft hover:shadow-lift hover:border-marigold/40 transition-all duration-300 grid grid-cols-1 sm:grid-cols-12">
                    {/* Photo Column */}
                    <Link
                      href={`/vendors?category=${encodeURIComponent(cat.slug)}`}
                      className="sm:col-span-5 relative aspect-[16/10] sm:aspect-auto sm:min-h-full bg-sand overflow-hidden block"
                    >
                      <img
                        src={imgSrc}
                        alt={cat.name}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06] motion-reduce:transform-none"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                      <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded-full bg-white/92 backdrop-blur-sm text-[10px] font-semibold text-ink tabular-nums">
                        {subs.length} {subs.length === 1 ? 'service' : 'services'}
                      </span>
                    </Link>

                    {/* Content Column */}
                    <div className="sm:col-span-7 p-5 sm:p-6 flex flex-col justify-between gap-4">
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-3">
                          <Link
                            href={`/vendors?category=${encodeURIComponent(cat.slug)}`}
                            className="font-serif text-xl sm:text-2xl font-medium text-ink leading-snug group-hover:text-marigold-dark transition-colors"
                          >
                            {cat.name}
                          </Link>
                          <Link
                            href={`/vendors?category=${encodeURIComponent(cat.slug)}`}
                            aria-label={`Browse ${cat.name}`}
                            className="w-8 h-8 rounded-full bg-sand text-ink flex items-center justify-center shrink-0 group-hover:bg-marigold group-hover:text-white transition-colors"
                          >
                            <ArrowUpRight className="w-4 h-4" />
                          </Link>
                        </div>

                        {cat.description && (
                          <p className="text-xs text-muted leading-relaxed line-clamp-2">
                            {cat.description}
                          </p>
                        )}

                        {subs.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {subs.map((sub: any) => {
                              const isMatch = qLower && sub.name?.toLowerCase().includes(qLower);
                              return (
                                <Link
                                  key={sub._id}
                                  href={`/vendors?subcategory=${encodeURIComponent(sub.slug)}`}
                                  className={`px-2.5 py-1 rounded-full text-[11px] font-medium border transition-colors ${
                                    isMatch
                                      ? 'bg-marigold text-white border-marigold'
                                      : 'bg-surface-elevated border-border text-ink hover:bg-brand hover:text-white hover:border-brand'
                                  }`}
                                >
                                  {sub.name}
                                </Link>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      <div className="pt-3 border-t border-border/70">
                        <Link
                          href={`/vendors?category=${encodeURIComponent(cat.slug)}`}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-marigold-dark hover:text-ink transition-colors"
                        >
                          Explore {cat.name}
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  </article>
                </RevealOnScroll>
              );
            })}
          </div>
          <Pagination
            pagination={pagination}
            onPageChange={handlePageChange}
            disabled={loading}
          />
          </div>
        )}
      </div>
    </div>
  );
}
