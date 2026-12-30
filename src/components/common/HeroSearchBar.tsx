'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';

export function HeroSearchBar() {
  const router = useRouter();
  const [q, setQ] = useState('');
  const [locality, setLocality] = useState('');

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const sp = new URLSearchParams({ city: 'Indore' });
    if (q.trim()) sp.set('q', q.trim());
    if (locality) sp.set('locality', locality);
    router.push(`/vendors?${sp.toString()}`);
  }

  return (
    <form
      onSubmit={handleSearch}
      className="bg-white border border-border rounded-3xl sm:rounded-full p-2 shadow-pill flex flex-col sm:flex-row items-stretch sm:items-center gap-1 w-full max-w-2xl"
    >
      <label className="flex-1 min-w-0 px-5 py-2 sm:py-1.5 cursor-text">
        <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-ink">Service</span>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Photographer, decor, caterer..."
          className="w-full min-w-0 bg-transparent text-sm text-ink placeholder:text-muted/70 focus:outline-none mt-0.5"
        />
      </label>

      <div className="hidden sm:block w-px h-8 bg-border shrink-0" aria-hidden="true" />

      <label className="w-full sm:w-48 px-5 py-2 sm:py-1.5 border-t sm:border-t-0 border-border/70">
        <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-ink">Indore Hub</span>
        <select
          aria-label="Select Indore locality"
          value={locality}
          onChange={(e) => setLocality(e.target.value)}
          className="w-full min-w-0 bg-transparent text-sm text-ink focus:outline-none mt-0.5 cursor-pointer"
        >
          <option value="">All neighborhoods</option>
          <option value="Vijay Nagar">Vijay Nagar</option>
          <option value="Palasia">Palasia</option>
          <option value="AB Road">AB Road</option>
          <option value="Scheme 54">Scheme 54</option>
          <option value="Super Corridor">Super Corridor</option>
          <option value="Bypass Road">Bypass Road</option>
        </select>
      </label>

      <button
        type="submit"
        aria-label="Search studios"
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 sm:py-3.5 rounded-2xl sm:rounded-full bg-marigold hover:bg-marigold-dark text-white text-sm font-semibold transition-colors shrink-0"
      >
        <Search className="w-4 h-4" />
        <span>Search</span>
      </button>
    </form>
  );
}
