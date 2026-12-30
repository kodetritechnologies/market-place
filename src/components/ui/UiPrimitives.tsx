'use client';

import React from 'react';
import { getInitials } from '@/lib/format';
import { X } from 'lucide-react';

/**
 * AAYOJAN Unified UI Primitives
 * Single component library shared by Customer Marketplace, Vendor Studio, and Admin Console.
 * Uses CSS custom-property semantic tokens so light and dark (.admin-theme) modes stay in harmony.
 */

export function StatusBadge({
  status,
  className = '',
}: {
  status?: string | null;
  className?: string;
}) {
  const s = (status || 'unknown').toLowerCase();
  const styles: Record<string, string> = {
    approved: 'bg-verified-soft text-verified border-verified/25',
    confirmed: 'bg-verified-soft text-verified border-verified/25',
    verified: 'bg-verified-soft text-verified border-verified/25',
    active: 'bg-verified-soft text-verified border-verified/25',
    processed: 'bg-verified-soft text-verified border-verified/25',
    resolved: 'bg-verified-soft text-verified border-verified/25',
    completed: 'bg-brand text-[#FAF7F2] border-brand',
    accepted: 'bg-sand text-ink border-ink/20',
    submitted: 'bg-marigold-soft text-marigold-dark border-marigold/30',
    under_review: 'bg-marigold-soft text-marigold-dark border-marigold/30',
    awaiting_payment: 'bg-marigold-soft text-marigold-dark border-marigold/30',
    awaiting_vendor: 'bg-marigold-soft text-marigold-dark border-marigold/30',
    tentative: 'bg-marigold-soft text-marigold-dark border-marigold/30',
    open: 'bg-marigold-soft text-marigold-dark border-marigold/30',
    investigating: 'bg-marigold-soft text-marigold-dark border-marigold/30',
    more_info_required: 'bg-marigold-soft text-marigold border-marigold/40',
    rejected: 'bg-danger-soft text-danger border-danger/25',
    cancelled: 'bg-danger-soft text-danger border-danger/25',
    suspended: 'bg-danger-soft text-danger border-danger/25',
    flagged: 'bg-danger-soft text-danger border-danger/25',
    draft: 'bg-sand text-muted border-border',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold capitalize tracking-wide border whitespace-nowrap ${
        styles[s] ?? 'bg-sand text-muted border-border'
      } ${className}`}
    >
      {s.replace(/_/g, ' ')}
    </span>
  );
}

export function StudioMonogram({ name, size = 'md' }: { name?: string | null; size?: 'sm' | 'md' | 'lg' }) {
  const sizes = {
    sm: 'w-9 h-9 text-xs rounded-xl',
    md: 'w-12 h-12 text-sm rounded-xl',
    lg: 'w-16 h-16 text-lg rounded-2xl',
  };
  return (
    <div
      className={`${sizes[size]} bg-brand-dark text-[#FAF8F4] font-serif font-semibold flex items-center justify-center shrink-0 border border-marigold/40 shadow-soft`}
    >
      {getInitials(name)}
    </div>
  );
}

export type KpiTone = 'neutral' | 'accent' | 'verified' | 'danger' | 'purple' | 'orange' | 'emerald' | 'sky';

export function KpiCard({
  label,
  value,
  hint,
  tone = 'neutral',
}: {
  label: string;
  value: string | number;
  hint?: string;
  tone?: KpiTone;
}) {
  // Clean solid accent lines unified across Customer, Vendor & Admin
  const topBarClass: Record<KpiTone, string> = {
    neutral: 'bg-brand/25',
    accent: 'bg-marigold',
    verified: 'bg-verified',
    danger: 'bg-danger',
    purple: 'bg-brand/40',
    orange: 'bg-marigold',
    emerald: 'bg-verified',
    sky: 'bg-muted/40',
  };

  return (
    <div className="relative bg-surface border border-border rounded-2xl p-4 sm:p-5 shadow-soft min-w-0 overflow-hidden transition-colors hover:border-ink/25">
      <div className={`absolute top-0 inset-x-0 h-[2px] ${topBarClass[tone]}`} />
      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">{label}</p>
      <p className="mt-2 text-xl sm:text-2xl font-serif font-semibold text-ink break-words tabular-nums">
        {value}
      </p>
      {hint && <p className="mt-1 text-xs text-muted leading-snug">{hint}</p>}
    </div>
  );
}

export function ToastBanner({
  message,
  type = 'info',
  onClose,
}: {
  message: string | null;
  type?: 'info' | 'success' | 'error';
  onClose?: () => void;
}) {
  if (!message) return null;
  const tones = {
    info: 'bg-sand text-ink border-border',
    success: 'bg-verified-soft text-verified border-verified/30',
    error: 'bg-danger-soft text-danger border-danger/30',
  };
  return (
    <div
      role="status"
      className={`border rounded-xl px-4 py-3 text-sm flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 shadow-soft ${tones[type]}`}
    >
      <span className="min-w-0 break-words font-medium">{message}</span>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Dismiss message"
          className="p-1 rounded-lg hover:bg-black/10 shrink-0 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="bg-surface border border-border rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-soft">
      <div className="space-y-1 min-w-0">
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h1 className="font-serif text-2xl sm:text-3xl font-medium text-ink leading-tight">{title}</h1>
        {description && <p className="text-xs sm:text-sm text-muted leading-relaxed">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>}
    </div>
  );
}

export function SectionCard({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`bg-surface border border-border rounded-2xl p-5 sm:p-6 shadow-soft ${className}`}>
      {children}
    </div>
  );
}
