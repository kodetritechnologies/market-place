'use client';

/**
 * Semantic adapter for the AAYOJAN Admin Console.
 * Re-exports the single unified component library from `@/components/ui/UiPrimitives`
 * so Customer, Vendor, and Admin never drift into separate design systems.
 */

import React from 'react';
import { KpiCard, StatusBadge, ToastBanner, type KpiTone } from '@/components/ui/UiPrimitives';

export function AdminStatusBadge({ status }: { status?: string | null }) {
  return <StatusBadge status={status} />;
}

export function StatCard({
  label,
  value,
  sub,
  tone = 'accent',
}: {
  label: string;
  value: string | number;
  sub?: string;
  tone?: KpiTone;
}) {
  return <KpiCard label={label} value={value} hint={sub} tone={tone} />;
}

export function AdminAlert({
  message,
  type = 'info',
  onClose,
}: {
  message: string | null;
  type?: 'info' | 'success' | 'error';
  onClose?: () => void;
}) {
  return <ToastBanner message={message} type={type} onClose={onClose} />;
}
