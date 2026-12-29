'use client';

import React, { Suspense, useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { LayoutGrid, List, Search, SlidersHorizontal } from 'lucide-react';
import { marketplaceService } from '@/services/marketplace.service';
import { PRICING_MODEL_LABELS } from '@/constants/navigation';
import { useDebounce } from '@/hooks/useDebounce';
import { VendorCard } from '@/components/common/VendorCard';
import { EmptyState } from '@/components/common/EmptyState';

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
  const [vendors, setVendors] = useState<any[]>([]);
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
        limit: 24,
      });
      setVendors(res.items ?? []);
    } catch {
      setVendors([]);
    } finally {
      setLoading(false);
    }
  }, [debouncedQ, filters.category, filters.subcategory, filters.city, filters.locality, filters.date, filters.pricing_model, filters.max_price_rupees, filters.min_rating, filters.featured, filters.sort]);

  useEffect(() => {
    void fetchResults();
  }, [fetchResults]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink">Find Verified Event Vendors</h1>
          <p className="text-sm text-muted mt-1">
            Only approved, active businesses appear here. Filter by Indore neighborhood, pricing model, date availability, and rating.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2">
          <select
            value={filters.sort}
            onChange={(e) => setFilters((f) => ({ ...f, sort: e.target.value }))}
            className="px-3 py-2 rounded-xl border border-border bg-surface text-xs font-medium"
          >
            <option value="featured">Sort: Featured First</option>
            <option value="rating">Sort: Highest Rated</option>
            <option value="price_asc">Sort: Price Low to High</option>
            <option value="price_desc">Sort: Price High to Low</option>
            <option value="newest">Sort: Newest</option>
          </select>

          <div className="flex rounded-xl border border-border bg-surface overflow-hidden">
            <button
              type="button"
              onClick={() => setView('grid')}
              aria-label="Grid view"
              className={`p-2 ${view === 'grid' ? 'bg-brand text-white' : 'text-muted'}`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setView('list')}
              aria-label="List view"
              className={`p-2 ${view === 'list' ? 'bg-brand text-white' : 'text-muted'}`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Filters Panel */}
      <div className="bg-surface border border-border rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
        <div className="lg:col-span-2 relative">
          <Search className="w-4 h-4 text-muted absolute left-3 top-3" />
          <input
            value={filters.q}
            onChange={(e) => setFilters((f) => ({ ...f, q: e.target.value }))}
            placeholder="Search studio, photographer, caterer..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-border bg-canvas text-sm"
          />
        </div>

        <select
          value={filters.category}
          onChange={(e) => setFilters((f) => ({ ...f, category: e.target.value, subcategory: '' }))}
          className="px-3 py-2 rounded-xl border border-border bg-canvas text-sm"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c._id} value={c.slug}>{c.name}</option>
          ))}
        </select>

        <select
          value={filters.city}
          onChange={(e) => setFilters((f) => ({ ...f, city: e.target.value }))}
          className="px-3 py-2 rounded-xl border border-border bg-canvas text-sm"
        >
          <option value="">All Cities</option>
          {Array.from(new Set(locations.map((l) => l.city))).map((city) => (
            <option key={city} value={city}>{city}</option>
          ))}
        </select>

        <input
          type="date"
          aria-label="Check availability for date"
          value={filters.date}
          onChange={(e) => setFilters((f) => ({ ...f, date: e.target.value }))}
          className="px-3 py-2 rounded-xl border border-border bg-canvas text-sm"
        />

        <div className="flex gap-2">
          <select
            value={filters.pricing_model}
            onChange={(e) => setFilters((f) => ({ ...f, pricing_model: e.target.value }))}
            className="w-full px-3 py-2 rounded-xl border border-border bg-canvas text-sm"
          >
            <option value="">Pricing Model</option>
            {Object.entries(PRICING_MODEL_LABELS).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
        </div>

        <input
          placeholder="Locality (e.g. Vijay Nagar)"
          value={filters.locality}
          onChange={(e) => setFilters((f) => ({ ...f, locality: e.target.value }))}
          className="px-3 py-2 rounded-xl border border-border bg-canvas text-sm"
        />

        <input
          type="number"
          placeholder="Max Budget (INR)"
          value={filters.max_price_rupees}
          onChange={(e) => setFilters((f) => ({ ...f, max_price_rupees: e.target.value }))}
          className="px-3 py-2 rounded-xl border border-border bg-canvas text-sm"
        />

        <select
          value={filters.min_rating}
          onChange={(e) => setFilters((f) => ({ ...f, min_rating: e.target.value }))}
          className="px-3 py-2 rounded-xl border border-border bg-canvas text-sm"
        >
          <option value="">Any Rating</option>
          <option value="4.5">4.5+ Stars</option>
          <option value="4">4.0+ Stars</option>
          <option value="3">3.0+ Stars</option>
        </select>

        <label className="flex items-center gap-2 px-3 py-2 rounded-xl border border-border bg-canvas text-xs font-medium cursor-pointer">
          <input
            type="checkbox"
            checked={filters.featured === 'true'}
            onChange={(e) => setFilters((f) => ({ ...f, featured: e.target.checked ? 'true' : '' }))}
          />
          Sponsored Featured Only
        </label>

        <button
          type="button"
          onClick={() =>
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
            })
          }
          className="px-3 py-2 rounded-xl border border-border text-xs font-semibold text-muted hover:text-ink inline-flex items-center justify-center gap-1"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          Reset Filters
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-pulse">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="h-72 rounded-2xl bg-sand" />
          ))}
        </div>
      ) : vendors.length === 0 ? (
        <EmptyState
          title="No verified studios match those filters"
          description="Try broadening your date, budget range, or neighborhood filter."
        />
      ) : (
        <div className={view === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' : 'space-y-4'}>
          {vendors.map((v) => (
            <VendorCard key={v._id} vendor={v} view={view} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function VendorsPage() {
  return (
    <Suspense fallback={<div className="max-w-7xl mx-auto px-4 py-12 text-sm text-muted">Loading vendors...</div>}>
      <VendorsDirectoryContent />
    </Suspense>
  );
}
