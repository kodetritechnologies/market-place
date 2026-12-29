import React from 'react';
import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
      <h1 className="font-serif text-4xl font-bold text-ink">Page Not Found</h1>
      <p className="text-sm text-muted">The event page or studio profile you requested could not be found.</p>
      <Link
        href="/vendors"
        className="inline-block px-5 py-2.5 rounded-xl bg-brand text-white text-sm font-semibold hover:bg-brand-light"
      >
        Explore Indore Vendors
      </Link>
    </div>
  );
}
