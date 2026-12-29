'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { MapPin, Search } from 'lucide-react';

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
      className="bg-white/95 backdrop-blur p-2 rounded-2xl shadow-xl border border-white/40 flex flex-col sm:flex-row gap-2 w-full max-w-2xl"
    >
      <div className="flex-1 min-w-0 flex items-center gap-2 px-3 py-2.5 sm:py-2 rounded-xl bg-canvas/80">
        <Search className="w-4 h-4 text-brand shrink-0" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search photographers, decor, caterers..."
          className="w-full min-w-0 bg-transparent text-sm text-ink placeholder:text-muted focus:outline-none"
        />
      </div>

      <div className="w-full sm:w-48 flex items-center gap-2 px-3 py-2.5 sm:py-2 rounded-xl bg-canvas/80">
        <MapPin className="w-4 h-4 text-marigold shrink-0" />
        <select
          aria-label="Select Indore locality"
          value={locality}
          onChange={(e) => setLocality(e.target.value)}
          className="w-full min-w-0 bg-transparent text-sm text-ink focus:outline-none"
        >
          <option value="">All Indore Hubs</option>
          <option value="Vijay Nagar">Vijay Nagar</option>
          <option value="Palasia">Palasia</option>
          <option value="AB Road">AB Road</option>
          <option value="Scheme 54">Scheme 54</option>
          <option value="Super Corridor">Super Corridor</option>
          <option value="Bypass Road">Bypass Road</option>
        </select>
      </div>

      <button
        type="submit"
        className="w-full sm:w-auto px-6 py-3 rounded-xl bg-marigold hover:bg-amber-600 text-white text-sm font-semibold shadow-xs transition-colors shrink-0"
      >
        Search Studios
      </button>
    </form>
  );
}
