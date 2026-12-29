'use client';

import React from 'react';

export function AdminStatusBadge({ status }: { status?: string | null }) {
  const s = (status || 'unknown').toLowerCase();
  const styles: Record<string, string> = {
    approved: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    active: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    confirmed: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    verified: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    processed: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    resolved: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    completed: 'bg-purple-500/20 text-purple-200 border-purple-400/35',
    submitted: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    under_review: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    open: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    investigating: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    more_info_required: 'bg-orange-500/15 text-orange-300 border-orange-500/30',
    rejected: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
    suspended: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
    flagged: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
        styles[s] ?? 'bg-slate-800/80 text-slate-300 border-slate-700'
      }`}
    >
      {s.replace(/_/g, ' ')}
    </span>
  );
}

export function StatCard({
  label,
  value,
  sub,
  tone = 'purple',
}: {
  label: string;
  value: string | number;
  sub?: string;
  tone?: 'purple' | 'orange' | 'emerald' | 'sky';
}) {
  const accentLine = {
    purple: 'from-[#7C3AED] to-[#A855F7]',
    orange: 'from-[#F97316] to-[#F59E0B]',
    emerald: 'from-[#10B981] to-[#34D399]',
    sky: 'from-[#0EA5E9] to-[#6366F1]',
  }[tone];

  return (
    <div className="relative bg-surface border border-border rounded-2xl p-4 shadow-sm hover:border-purple-500/40 transition-colors overflow-hidden">
      <div className={`absolute top-0 inset-x-0 h-0.5 bg-gradient-to-r ${accentLine}`} />
      <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">{label}</p>
      <p className="mt-1.5 text-2xl font-bold text-ink tabular-nums">{value}</p>
      {sub && <p className="mt-1 text-xs text-muted">{sub}</p>}
    </div>
  );
}

export function AdminAlert({ message, type = 'info', onClose }: { message: string | null; type?: 'info' | 'success' | 'error'; onClose?: () => void }) {
  if (!message) return null;
  const map = {
    info: 'bg-indigo-500/15 border-indigo-500/35 text-indigo-200',
    success: 'bg-emerald-500/15 border-emerald-500/35 text-emerald-200',
    error: 'bg-rose-500/15 border-rose-500/35 text-rose-200',
  };
  return (
    <div className={`border rounded-xl px-4 py-3 text-sm flex items-center justify-between gap-3 ${map[type]}`}>
      <span>{message}</span>
      {onClose && (
        <button type="button" onClick={onClose} className="text-xs font-semibold underline hover:opacity-80">Dismiss</button>
      )}
    </div>
  );
}
