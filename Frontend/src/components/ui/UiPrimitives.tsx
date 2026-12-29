'use client';

import React from 'react';
import { getInitials } from '@/lib/format';

export function StatusBadge({
  status,
  className = '',
}: {
  status?: string | null;
  className?: string;
}) {
  const s = (status || 'unknown').toLowerCase();
  const styles: Record<string, string> = {
    approved: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    confirmed: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    completed: 'bg-indigo-50 text-brand border-indigo-200',
    verified: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    active: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    accepted: 'bg-sky-50 text-sky-800 border-sky-200',
    submitted: 'bg-amber-50 text-amber-800 border-amber-200',
    under_review: 'bg-amber-50 text-amber-800 border-amber-200',
    awaiting_payment: 'bg-amber-50 text-amber-800 border-amber-200',
    awaiting_vendor: 'bg-amber-50 text-amber-800 border-amber-200',
    more_info_required: 'bg-orange-50 text-orange-800 border-orange-200',
    rejected: 'bg-rose-50 text-rose-800 border-rose-200',
    cancelled: 'bg-rose-50 text-rose-800 border-rose-200',
    suspended: 'bg-rose-50 text-rose-800 border-rose-200',
    draft: 'bg-stone-100 text-stone-700 border-stone-200',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
        styles[s] ?? 'bg-stone-100 text-stone-700 border-stone-200'
      } ${className}`}
    >
      {s.replace(/_/g, ' ')}
    </span>
  );
}

export function StudioMonogram({ name, size = 'md' }: { name?: string | null; size?: 'sm' | 'md' | 'lg' }) {
  const sizes = {
    sm: 'w-9 h-9 text-xs',
    md: 'w-12 h-12 text-sm',
    lg: 'w-16 h-16 text-lg',
  };
  return (
    <div
      className={`${sizes[size]} rounded-xl bg-gradient-to-br from-brand to-brand-light text-white font-serif font-semibold flex items-center justify-center shrink-0 shadow-sm`}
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
    <div className="bg-surface border border-border rounded-2xl p-3.5 sm:p-5 shadow-xs min-w-0">
      <p className="text-[11px] sm:text-xs font-medium uppercase tracking-wider text-muted">{label}</p>
      <p className="mt-1.5 sm:mt-2 text-lg sm:text-2xl font-serif font-semibold text-ink break-words tabular-nums">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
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
    info: 'bg-indigo-50 text-brand border-indigo-200',
    success: 'bg-emerald-50 text-emerald-900 border-emerald-200',
    error: 'bg-rose-50 text-rose-900 border-rose-200',
  };
  return (
    <div className={`border rounded-xl px-4 py-3 text-sm flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 ${tones[type]}`}>
      <span className="min-w-0 break-words">{message}</span>
      {onClose && (
        <button type="button" onClick={onClose} className="text-xs font-semibold underline shrink-0">
          Dismiss
        </button>
      )}
    </div>
  );
}
