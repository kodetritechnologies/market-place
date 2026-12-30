import React from 'react';
import Link from 'next/link';
import { Compass } from 'lucide-react';

export function EmptyState({
  title,
  description,
  ctaHref,
  ctaLabel,
}: {
  title: string;
  description: string;
  ctaHref?: string;
  ctaLabel?: string;
}) {
  return (
    <div className="bg-surface border border-border rounded-3xl p-10 sm:p-12 text-center max-w-lg mx-auto shadow-soft">
      <div className="w-12 h-12 rounded-2xl bg-sand text-brand flex items-center justify-center mx-auto mb-4">
        <Compass className="w-6 h-6" />
      </div>
      <h3 className="font-serif text-xl sm:text-2xl font-bold text-ink">{title}</h3>
      <p className="mt-2 text-sm text-muted leading-relaxed">{description}</p>
      {ctaHref && ctaLabel && (
        <Link href={ctaHref} className="btn-primary mt-6">
          {ctaLabel}
        </Link>
      )}
    </div>
  );
}
