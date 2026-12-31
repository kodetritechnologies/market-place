'use client';

import React, { Suspense, useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Calendar,
  LayoutGrid,
  List,
  MapPin,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { marketplaceService } from '@/services/marketplace.service';
import { PRICING_MODEL_LABELS } from '@/constants/navigation';
import { useDebounce } from '@/hooks/useDebounce';
import { VendorCard } from '@/components/common/VendorCard';
import { EmptyState } from '@/components/common/EmptyState';
import { BrandBanner } from '@/components/ui/BrandBanner';
import { Pagination } from '@/components/ui/Pagination';
import {
  DEFAULT_PAGE_SIZE,
  PaginationMeta,
  buildPaginationParams,
  createInitialPagination,
  normalizePagination,
} from '@/lib/pagination';

function VendorsDirectoryContent() {
  const sp = useSearchParams();
  const [filters, setFilters] = useState({
    q: sp.get('q') ?? '',
    category: sp.get('category') ?? '',
    subcategory: sp.get('subcategory') ?? '',
    city: sp.get('city') ?? '',
    locality: sp.get('locality') ?? '',
    date: sp.get('date') ?? '',
    pricing_model: sp.get('pricing_model') ?? '',
    max_price_rupees: '',
    min_rating: '',
    featured: '',
    sort: 'featured',
  });

  const debouncedQ = useDebounce(filters.q, 300);
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [vendors, setVendors] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<PaginationMeta>(() =>
    createInitialPagination(DEFAULT_PAGE_SIZE)
  );
  const [categories, setCategories] = useState<any[]>([]);
  const [locations, setLocations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([marketplaceService.getCategories(), marketplaceService.getLocations()])
      .then(([cats, locs]) => {
        setCategories(cats.categories ?? []);
        setLocations(locs.all ?? []);
      })
      .catch(() => null);
  }, []);

  const fetchResults = useCallback(async () => {
    setLoading(true);
    try {
      const pageParams = buildPaginationParams(page, DEFAULT_PAGE_SIZE);
      const res = await marketplaceService.searchVendors({
        q: debouncedQ || undefined,
        category: filters.category || undefined,
        subcategory: filters.subcategory || undefined,
        city: filters.city || undefined,
        locality: filters.locality || undefined,
        date: filters.date || undefined,
        pricing_model: filters.pricing_model || undefined,
        max_price_paise: filters.max_price_rupees ? Math.round(Number(filters.max_price_rupees) * 100) : undefined,
        min_rating: filters.min_rating || undefined,
        featured: filters.featured || undefined,
        sort: filters.sort || 'featured',
        ...pageParams,
      });
      setVendors(res.items ?? []);
      setPagination(normalizePagination(res.pagination, DEFAULT_PAGE_SIZE));
    } catch {
      setVendors([]);
      setPagination(createInitialPagination(DEFAULT_PAGE_SIZE));
    } finally {
      setLoading(false);
    }
  }, [
    page,
    debouncedQ,
    filters.category,
    filters.subcategory,
    filters.city,
    filters.locality,
    filters.date,
    filters.pricing_model,
    filters.max_price_rupees,
    filters.min_rating,
    filters.featured,
    filters.sort,
  ]);

  // Reset to page 1 whenever filters or sort change
  useEffect(() => {
    setPage(1);
  }, [
    debouncedQ,
    filters.category,
    filters.subcategory,
    filters.city,
    filters.locality,
    filters.date,
    filters.pricing_model,
    filters.max_price_rupees,
    filters.min_rating,
    filters.featured,
    filters.sort,
  ]);

  useEffect(() => {
    void fetchResults();
  }, [fetchResults]);

  const handlePageChange = (nextPage: number) => {
    setPage(nextPage);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const sidebarFilterCount = [
    filters.category,
    filters.subcategory,
    filters.city,
    filters.locality,
    filters.date,
    filters.pricing_model,
    filters.max_price_rupees,
    filters.min_rating,
    filters.featured,
  ].filter(Boolean).length;

  const activeChips: Array<{ key: string; label: string; clear: () => void }> = [];
  if (filters.q) {
    activeChips.push({
      key: 'q',
      label: `"${filters.q}"`,
      clear: () => setFilters((f) => ({ ...f, q: '' })),
    });
  }
  if (filters.category) {
    const catName = categories.find((c) => c.slug === filters.category)?.name || filters.category;
    activeChips.push({
      key: 'category',
      label: catName,
      clear: () => setFilters((f) => ({ ...f, category: '', subcategory: '' })),
    });
  }
  if (filters.subcategory) {
    activeChips.push({
      key: 'subcategory',
      label: filters.subcategory,
      clear: () => setFilters((f) => ({ ...f, subcategory: '' })),
    });
  }
  if (filters.city) {
    activeChips.push({
      key: 'city',
      label: filters.city,
      clear: () => setFilters((f) => ({ ...f, city: '' })),
    });
  }
  if (filters.locality) {
    activeChips.push({
      key: 'locality',
      label: filters.locality,
      clear: () => setFilters((f) => ({ ...f, locality: '' })),
    });
  }
  if (filters.date) {
    activeChips.push({
      key: 'date',
      label: `Date: ${filters.date}`,
      clear: () => setFilters((f) => ({ ...f, date: '' })),
    });
  }
  if (filters.pricing_model) {
    activeChips.push({
      key: 'pricing_model',
      label: PRICING_MODEL_LABELS[filters.pricing_model] || filters.pricing_model,
      clear: () => setFilters((f) => ({ ...f, pricing_model: '' })),
    });
  }
  if (filters.max_price_rupees) {
    activeChips.push({
      key: 'max_price_rupees',
      label: `Max ₹${Number(filters.max_price_rupees).toLocaleString('en-IN')}`,
      clear: () => setFilters((f) => ({ ...f, max_price_rupees: '' })),
    });
  }
  if (filters.min_rating) {
    activeChips.push({
      key: 'min_rating',
      label: `${filters.min_rating}+ Stars`,
      clear: () => setFilters((f) => ({ ...f, min_rating: '' })),
    });
  }
  if (filters.featured === 'true') {
    activeChips.push({
      key: 'featured',
      label: 'Featured Only',
      clear: () => setFilters((f) => ({ ...f, featured: '' })),
    });
  }

  const resetFilters = () =>
    setFilters({
      q: '',
      category: '',
      subcategory: '',
      city: '',
      locality: '',
      date: '',
      pricing_model: '',
      max_price_rupees: '',
      min_rating: '',
      featured: '',
      sort: 'featured',
    });

  const cityOptions = Array.from(new Set(locations.map((l) => l.city).filter(Boolean)));

  const renderFilterControls = () => (
    <div className="divide-y divide-border/70">
      {/* Category */}
      <div className="pb-4 space-y-2">
        <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
          Category
        </label>
        <select
          aria-label="Category filter"
          value={filters.category}
          onChange={(e) => setFilters((f) => ({ ...f, category: e.target.value, subcategory: '' }))}
          className="input-field py-2 text-xs"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c._id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Location */}
      <div className="py-4 space-y-2.5">
        <label className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
          <MapPin className="w-3.5 h-3.5 text-marigold" />
          Location
        </label>
        <select
          aria-label="City filter"
          value={filters.city}
          onChange={(e) => setFilters((f) => ({ ...f, city: e.target.value }))}
          className="input-field py-2 text-xs"
        >
          <option value="">All Cities</option>
          {cityOptions.map((city) => (
            <option key={city} value={city}>
              {city}
            </option>
          ))}
        </select>
        <input
          aria-label="Locality filter"
          placeholder="Locality (e.g. Vijay Nagar)"
          value={filters.locality}
          onChange={(e) => setFilters((f) => ({ ...f, locality: e.target.value }))}
          className="input-field py-2 text-xs"
        />
      </div>

      {/* Availability Date */}
      <div className="py-4 space-y-2">
        <label className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
          <Calendar className="w-3.5 h-3.5 text-marigold" />
          Event Date
        </label>
        <input
          type="date"
          aria-label="Check availability for date"
          value={filters.date}
          onChange={(e) => setFilters((f) => ({ ...f, date: e.target.value }))}
          className="input-field py-2 text-xs"
        />
      </div>

      {/* Pricing & Budget */}
      <div className="py-4 space-y-2.5">
        <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
          Budget &amp; Pricing
        </label>
        <select
          aria-label="Pricing model filter"
          value={filters.pricing_model}
          onChange={(e) => setFilters((f) => ({ ...f, pricing_model: e.target.value }))}
          className="input-field py-2 text-xs"
        >
          <option value="">Any Pricing Model</option>
          {Object.entries(PRICING_MODEL_LABELS).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
        <input
          type="number"
          aria-label="Max budget in INR"
          placeholder="Max Budget (INR)"
          value={filters.max_price_rupees}
          onChange={(e) => setFilters((f) => ({ ...f, max_price_rupees: e.target.value }))}
          className="input-field py-2 text-xs"
        />
      </div>

      {/* Rating Chips */}
      <div className="py-4 space-y-2.5">
        <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
          Minimum Rating
        </span>
        <div className="flex flex-wrap gap-1.5">
          {[
            { value: '', label: 'Any' },
            { value: '4.5', label: '4.5+' },
            { value: '4', label: '4.0+' },
            { value: '3', label: '3.0+' },
          ].map((opt) => {
            const active = filters.min_rating === opt.value;
            return (
              <button
                key={opt.value || 'any'}
                type="button"
                aria-pressed={active}
                onClick={() => setFilters((f) => ({ ...f, min_rating: opt.value }))}
                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors tabular-nums ${
                  active
                    ? 'bg-brand text-white border-brand'
                    : 'bg-canvas border-border text-ink hover:border-ink/40'
                }`}
              >
                {opt.value && (
                  <Star
                    className={`w-3 h-3 ${
                      active ? 'fill-amber-300 text-amber-300' : 'fill-marigold text-marigold'
                    }`}
                  />
                )}
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Featured Toggle */}
      <div className="pt-4">
        <button
          type="button"
          aria-pressed={filters.featured === 'true'}
          onClick={() =>
            setFilters((f) => ({ ...f, featured: f.featured === 'true' ? '' : 'true' }))
          }
          className={`w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold border transition-colors ${
            filters.featured === 'true'
              ? 'bg-marigold text-white border-marigold'
              : 'bg-canvas border-border text-ink hover:border-marigold/50 hover:bg-marigold-soft/50'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          Featured Studios Only
        </button>
      </div>
    </div>
  );

  return (
    <div>
      {/* Full-Width Edge-to-Edge Editorial Banner */}
      <BrandBanner
        fullWidth
        eyebrow="Verified Marketplace"
        title="Curated Event Vendors"
        subtitle={
          !loading && pagination.total > 0
            ? `${pagination.total} KYC-verified studios ready for weddings, summits & celebrations.`
            : 'KYC-verified studios ready for weddings, summits & celebrations.'
        }
        ctaLabel="List Your Studio"
        ctaHref="/register"
        imageSrc="/images/hero-indore-celebration.jpg"
        imageAlt="Indore wedding celebration venue"
      />

      {/* 2-Column Marketplace Layout: Sticky Left Sidebar + Results */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* Desktop Sticky Left Filter Sidebar */}
        <aside
          aria-label="Vendor filters"
          className="hidden lg:block lg:col-span-3 lg:sticky lg:top-[88px] lg:self-start lg:max-h-[calc(100vh-104px)] lg:overflow-y-auto no-scrollbar bg-surface border border-border rounded-2xl p-5 shadow-soft"
        >
          <div className="flex items-center justify-between gap-2 pb-4 mb-4 border-b border-border/80">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-ink">
              <SlidersHorizontal className="w-3.5 h-3.5 text-marigold" />
              <span>Filters</span>
              {sidebarFilterCount > 0 && (
                <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-brand text-white text-[10px] flex items-center justify-center tabular-nums">
                  {sidebarFilterCount}
                </span>
              )}
            </div>
            {sidebarFilterCount > 0 && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-marigold-dark hover:text-ink transition-colors"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
            )}
          </div>

          {renderFilterControls()}
        </aside>

        {/* Right Content Area */}
        <div className="lg:col-span-9 min-w-0 space-y-5">
          {/* Compact Top Toolbar: Search + Mobile Filters Button + Sort + View */}
          <div className="bg-surface border border-border rounded-2xl p-2 shadow-soft flex flex-col sm:flex-row sm:items-center gap-2">
            <div className="relative flex-1 min-w-0">
              <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                value={filters.q}
                onChange={(e) => setFilters((f) => ({ ...f, q: e.target.value }))}
                placeholder="Search studio, photographer, caterer..."
                className="w-full h-10 pl-10 pr-8 rounded-xl bg-transparent text-sm text-ink placeholder:text-muted/80 focus:outline-none focus:bg-canvas"
              />
              {filters.q && (
                <button
                  type="button"
                  onClick={() => setFilters((f) => ({ ...f, q: '' }))}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-muted hover:text-ink hover:bg-sand"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
              {/* Mobile Filter Drawer Trigger */}
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="lg:hidden h-10 px-3.5 rounded-xl border border-border bg-surface-elevated text-xs font-semibold text-ink inline-flex items-center gap-1.5"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-marigold" />
                Filters
                {sidebarFilterCount > 0 && (
                  <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-brand text-white text-[10px] flex items-center justify-center tabular-nums">
                    {sidebarFilterCount}
                  </span>
                )}
              </button>

              <select
                aria-label="Sort vendors"
                value={filters.sort}
                onChange={(e) => setFilters((f) => ({ ...f, sort: e.target.value }))}
                className="h-10 px-3 rounded-xl border border-border bg-canvas text-xs font-semibold text-ink focus:outline-none focus:border-marigold"
              >
                <option value="featured">Sort: Featured</option>
                <option value="rating">Sort: Highest Rated</option>
                <option value="price_asc">Sort: Price Low → High</option>
                <option value="price_desc">Sort: Price High → Low</option>
                <option value="newest">Sort: Newest</option>
              </select>

              <div className="flex rounded-xl border border-border bg-canvas p-0.5">
                <button
                  type="button"
                  onClick={() => setView('grid')}
                  aria-label="Grid view"
                  aria-pressed={view === 'grid'}
                  className={`p-2 rounded-lg transition-colors ${
                    view === 'grid' ? 'bg-brand text-white' : 'text-muted hover:text-ink'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setView('list')}
                  aria-label="List view"
                  aria-pressed={view === 'list'}
                  className={`p-2 rounded-lg transition-colors ${
                    view === 'list' ? 'bg-brand text-white' : 'text-muted hover:text-ink'
                  }`}
                >
                  <List className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Active Filter Chips Row */}
          {activeChips.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              {activeChips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  onClick={chip.clear}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sand border border-border text-xs font-medium text-ink hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700 transition-colors"
                >
                  <span>{chip.label}</span>
                  <X className="w-3 h-3" />
                </button>
              ))}
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold text-marigold-dark hover:text-ink transition-colors"
              >
                <RotateCcw className="w-3 h-3" />
                Clear all
              </button>
            </div>
          )}

          {/* Results Grid / List */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 animate-pulse">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div key={idx} className="h-72 rounded-2xl bg-sand" />
              ))}
            </div>
          ) : vendors.length === 0 ? (
            <EmptyState
              title="No verified studios match those filters"
              description="Try broadening your date, budget range, or neighborhood filter to explore more studios."
            />
          ) : (
            <div className="space-y-8">
              <div
                className={
                  view === 'grid'
                    ? 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5'
                    : 'space-y-4'
                }
              >
                {vendors.map((v) => (
                  <VendorCard key={v._id} vendor={v} view={view} />
                ))}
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

      {/* Mobile Slide-Over Filters Drawer */}
      {mobileFiltersOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex justify-end bg-black/50 backdrop-blur-sm backdrop-enter"
          role="dialog"
          aria-modal="true"
          aria-label="Filters"
        >
          <div className="w-full max-w-xs h-full bg-surface shadow-lift flex flex-col modal-enter">
            <div className="px-5 py-4 border-b border-border flex items-center justify-between">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-ink">
                <SlidersHorizontal className="w-3.5 h-3.5 text-marigold" />
                Filters
              </div>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="p-1.5 rounded-lg text-muted hover:text-ink hover:bg-canvas"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">{renderFilterControls()}</div>
            <div className="p-4 border-t border-border bg-canvas/60 flex items-center gap-2.5">
              <button
                type="button"
                onClick={resetFilters}
                className="flex-1 h-10 rounded-xl border border-border bg-surface text-xs font-semibold text-ink"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="flex-1 h-10 rounded-xl bg-brand text-white text-xs font-semibold"
              >
                Show {pagination.total}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function VendorsPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 text-sm text-muted">Loading vendor directory...</div>
      }
    >
      <VendorsDirectoryContent />
    </Suspense>
  );
}
