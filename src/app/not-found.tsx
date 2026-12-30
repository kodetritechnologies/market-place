import React from 'react';
import Link from 'next/link';
import { ArrowRight, Compass } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="max-w-lg mx-auto px-4 py-24 text-center space-y-5">
      <div className="w-14 h-14 rounded-2xl bg-sand text-brand flex items-center justify-center mx-auto shadow-soft">
        <Compass className="w-7 h-7" />
      </div>
      <span className="eyebrow justify-center">404</span>
      <h1 className="font-serif text-4xl font-bold text-ink">Page Not Found</h1>
      <p className="text-sm text-muted leading-relaxed">
        The event page or studio profile you requested could not be found.
      </p>
      <div className="pt-2 flex flex-wrap justify-center gap-3">
        <Link href="/vendors" className="btn-primary">
          Explore Vendors
          <ArrowRight className="w-4 h-4" />
        </Link>
        <Link href="/" className="btn-secondary">
          Return Home
        </Link>
      </div>
    </div>
  );
}
