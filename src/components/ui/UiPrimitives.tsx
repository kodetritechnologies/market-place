'use client';

import React from 'react';
import { getInitials } from '@/lib/format';
import { X } from 'lucide-react';

export function StatusBadge({
  status,
  className = '',
}: {
  status?: string | null;
  className?: string;
}) {
  const s = (status || 'unknown').toLowerCase();
  const styles: Record<string, string> = {
    approved: 'bg-emerald-50/90 text-emerald-900 border-emerald-200/90',
    confirmed: 'bg-emerald-50/90 text-emerald-900 border-emerald-200/90',
    completed: 'bg-indigo-50/90 text-brand border-indigo-200/80',
    verified: 'bg-emerald-50/90 text-emerald-900 border-emerald-200/90',
    active: 'bg-emerald-50/90 text-emerald-900 border-emerald-200/90',
    accepted: 'bg-sky-50/90 text-sky-900 border-sky-200/90',
    submitted: 'bg-marigold-soft text-marigold-dark border-amber-200/90',
    under_review: 'bg-marigold-soft text-marigold-dark border-amber-200/90',
    awaiting_payment: 'bg-marigold-soft text-marigold-dark border-amber-200/90',
    awaiting_vendor: 'bg-marigold-soft text-marigold-dark border-amber-200/90',
    more_info_required: 'bg-orange-50 text-orange-900 border-orange-200/90',
    rejected: 'bg-rose-50 text-rose-900 border-rose-200/90',
    cancelled: 'bg-rose-50 text-rose-900 border-rose-200/90',
    suspended: 'bg-rose-50 text-rose-900 border-rose-200/90',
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
      className={`${sizes[size]} bg-brand text-amber-100 font-serif font-semibold flex items-center justify-center shrink-0 border border-brand-light/40 shadow-soft`}
    >
      {getInitials(name)}
    </div>
  );
}

export function KpiCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: string | number;
  hint?: string;
}) {
  return (
    <div className="bg-surface border border-border/90 rounded-2xl p-4 sm:p-5 shadow-soft min-w-0">
      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">{label}</p>
      <p className="mt-2 text-xl sm:text-2xl font-serif font-bold text-ink break-words tabular-nums">{value}</p>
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
    info: 'bg-indigo-50/90 text-brand border-indigo-200/80',
    success: 'bg-emerald-50/90 text-emerald-950 border-emerald-200/90',
    error: 'bg-rose-50/95 text-rose-950 border-rose-200/90',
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
          className="p-1 rounded-lg hover:bg-black/5 shrink-0 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
