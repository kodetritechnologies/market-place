import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

/**
 * AAYOJAN Editorial Brand Banner
 * Built following `banner-design` skill rules:
 * - Safe-zone composition (critical copy inside central area)
 * - Max 2 fonts (Fraunces serif display + DM Sans body)
 * - Single primary CTA with >= 44px touch height
 * - Strong foreground/background contrast (>= 4.5:1) via controlled scrim
 */
export function BrandBanner({
  eyebrow,
  title,
  subtitle,
  ctaLabel,
  ctaHref,
  imageSrc,
  imageAlt,
  variant = 'editorial',
  fullWidth = false,
}: {
  eyebrow: string;
  title: React.ReactNode;
  subtitle?: string;
  ctaLabel?: string;
  ctaHref?: string;
  imageSrc?: string;
  imageAlt?: string;
  variant?: 'editorial' | 'obsidian' | 'plaster';
  fullWidth?: boolean;
}) {
  if (variant === 'plaster') {
    return (
      <section className="relative rounded-[2rem] bg-sand border border-border overflow-hidden">
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_90%_10%,rgba(200,75,49,0.08),transparent_48%)]" />
        <div className="relative z-10 px-7 py-10 sm:px-12 sm:py-12 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 space-y-2.5">
            <span className="eyebrow">{eyebrow}</span>
            <h2 className="font-serif text-3xl sm:text-4xl font-normal text-ink leading-[1.1]">{title}</h2>
            {subtitle && <p className="text-sm sm:text-base text-muted max-w-2xl leading-relaxed">{subtitle}</p>}
          </div>
          {ctaLabel && ctaHref && (
            <div className="lg:col-span-4 flex lg:justify-end">
              <Link href={ctaHref} className="btn-accent min-h-[44px]">
                {ctaLabel}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          )}
        </div>
      </section>
    );
  }

  return (
    <section
      className={`relative bg-brand-dark text-[#FFFDF8] overflow-hidden flex items-center animate-fade-up ${
        fullWidth
          ? 'w-full min-h-[240px] sm:min-h-[270px] border-b border-gold/25'
          : 'rounded-[2rem] border border-gold/25 min-h-[260px]'
      }`}
    >
      {imageSrc && (
        <>
          <img
            src={imageSrc}
            alt={imageAlt || ''}
            loading="lazy"
            className="absolute inset-0 w-full h-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#2B1922]/90 via-[#2B1922]/72 to-[#2B1922]/30" />
        </>
      )}
      {!imageSrc && (
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_85%_20%,rgba(217,119,6,0.28),transparent_50%)]" />
      )}
      <div
        className={`relative z-10 w-full flex flex-col lg:flex-row lg:items-end justify-between gap-6 ${
          fullWidth
            ? 'max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-12'
            : 'px-7 py-10 sm:px-12 sm:py-14'
        }`}
      >
        <div className="max-w-2xl space-y-3">
          <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-marigold-light">
            <span className="w-5 h-px bg-marigold-light" aria-hidden="true" />
            {eyebrow}
          </span>
          <h2 className="font-serif text-3xl sm:text-5xl font-normal leading-[1.06]">{title}</h2>
          {subtitle && <p className="text-sm sm:text-base text-stone-300 max-w-xl leading-relaxed">{subtitle}</p>}
        </div>
        {ctaLabel && ctaHref && (
          <Link
            href={ctaHref}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-3 rounded-full bg-marigold hover:bg-marigold-dark text-white text-sm font-semibold transition-colors shrink-0 w-fit"
          >
            {ctaLabel}
            <ArrowRight className="w-4 h-4" />
          </Link>
        )}
      </div>
    </section>
  );
}
