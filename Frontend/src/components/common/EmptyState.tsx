import React from 'react';
import Link from 'next/link';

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
    <div className="bg-surface border border-border rounded-2xl p-10 text-center max-w-lg mx-auto">
      <h3 className="font-serif text-xl font-semibold text-ink">{title}</h3>
      <p className="mt-2 text-sm text-muted">{description}</p>
      {ctaHref && ctaLabel && (
        <Link
          href={ctaHref}
          className="inline-block mt-5 px-5 py-2.5 rounded-xl bg-brand text-white text-sm font-semibold hover:bg-brand-light"
        >
          {ctaLabel}
        </Link>
      )}
    </div>
  );
}
