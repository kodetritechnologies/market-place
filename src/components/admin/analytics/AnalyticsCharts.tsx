'use client';

import React, { useState } from 'react';
import { formatINR } from '@/lib/admin/format';

export interface CityMetricRow {
  _id?: string | null;
  vendors: number;
  avg_rating?: number;
}

export interface CategoryMetricRow {
  category_name?: string;
  services: number;
  avg_price_paise: number;
}

export interface BookingStatusRow {
  _id?: string | null;
  count: number;
  volume_paise: number;
}

export interface BookingPointRow {
  _id?: string;
  booking_number?: string;
  booking_status?: string;
  created_at?: string;
  price_snapshot?: { total_paise?: number };
}

export interface QuotationPointRow {
  _id?: string;
  quotation_number?: string;
  status?: string;
  total_paise?: number;
  created_at?: string;
}

export interface VendorMetricRow {
  _id?: string;
  display_name?: string;
  verification_status?: string;
  starting_price_paise?: number;
  average_rating?: number;
  rating_count?: number;
}

const STATUS_COLORS: Record<string, { stroke: string; dot: string; label: string }> = {
  confirmed: { stroke: '#0F6E52', dot: 'bg-emerald-400', label: 'Confirmed' },
  completed: { stroke: '#5B1A2B', dot: 'bg-marigold', label: 'Completed' },
  tentative: { stroke: '#D97706', dot: 'bg-amber-400', label: 'Tentative Hold' },
  pending: { stroke: '#D97706', dot: 'bg-marigold', label: 'Pending' },
  cancelled: { stroke: '#F43F5E', dot: 'bg-rose-400', label: 'Cancelled' },
};

const FALLBACK_PALETTE = ['#2A171C', '#5B1A2B', '#D97706', '#D97706'];

function compactINR(paise: number): string {
  const rupees = Math.round((paise || 0) / 100);
  if (rupees >= 100000) return `₹${(rupees / 100000).toFixed(rupees % 100000 === 0 ? 1 : 2).replace(/\.0+$/, '')}L`;
  if (rupees >= 1000) return `₹${Math.round(rupees / 1000)}k`;
  return `₹${rupees}`;
}

function shortLabel(text: string, max = 11): string {
  const first = text.split('&')[0].trim();
  return first.length > max ? `${first.slice(0, max - 1)}…` : first;
}

function buildSmoothPath(pts: Array<{ x: number; y: number }>): string {
  if (pts.length === 0) return '';
  if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i];
    const p1 = pts[i + 1];
    const cx = ((p0.x + p1.x) / 2).toFixed(1);
    d += ` C ${cx} ${p0.y.toFixed(1)}, ${cx} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }
  return d;
}

/** Smooth SVG Area & Line Graph across bookings and quotations */
export function BookingAreaLineGraph({
  bookings,
  quotations = [],
}: {
  bookings: BookingPointRow[];
  quotations?: QuotationPointRow[];
}) {
  const [mode, setMode] = useState<'cumulative' | 'transactions'>('cumulative');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const sortedBookings = [...bookings].sort(
    (a, b) => new Date(a.created_at || 0).getTime() - new Date(b.created_at || 0).getTime()
  );

  let runningPaise = 0;
  const bookingTimeline = sortedBookings.map((b) => {
    const amt = b.price_snapshot?.total_paise || 0;
    runningPaise += amt;
    const dt = b.created_at
      ? new Date(b.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })
      : 'Recent';
    return {
      label: b.booking_number || 'Order',
      dateLabel: dt,
      status: b.booking_status || 'booking',
      orderPaise: amt,
      cumulativePaise: runningPaise,
      kind: 'Booking' as const,
    };
  });

  const quoteEntries = quotations.map((q) => ({
    label: q.quotation_number || 'Quote',
    dateLabel: q.created_at
      ? new Date(q.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })
      : 'Recent',
    status: q.status || 'quoted',
    orderPaise: q.total_paise || 0,
    cumulativePaise: runningPaise,
    kind: 'Quotation' as const,
  }));

  const rawPoints =
    mode === 'cumulative'
      ? [
          {
            label: 'Baseline',
            dateLabel: 'Start',
            status: 'opening',
            orderPaise: 0,
            cumulativePaise: 0,
            kind: 'Booking' as const,
          },
          ...bookingTimeline,
        ]
      : [...bookingTimeline, ...quoteEntries];

  const values = rawPoints.map((p) => (mode === 'cumulative' ? p.cumulativePaise : p.orderPaise));
  const maxVal = Math.max(...values, 10000);

  const W = 560;
  const H = 220;
  const padL = 56;
  const padR = 24;
  const padT = 22;
  const padB = 42;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const coords = rawPoints.map((pt, i) => {
    const val = mode === 'cumulative' ? pt.cumulativePaise : pt.orderPaise;
    const x = rawPoints.length <= 1 ? padL + plotW / 2 : padL + (i / (rawPoints.length - 1)) * plotW;
    const y = padT + plotH - (val / maxVal) * plotH;
    return { ...pt, x, y, val };
  });

  const linePath = buildSmoothPath(coords);
  const areaPath =
    coords.length > 0
      ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`
      : '';

  const activePoint = hoveredIdx !== null && coords[hoveredIdx] ? coords[hoveredIdx] : coords[coords.length - 1];
  const yTicks = [0, 0.25, 0.5, 0.75, 1];

  return (
    <div className="bg-surface border border-border rounded-2xl p-5 space-y-4 shadow-soft">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-serif font-medium text-ink">Contract Revenue &amp; Order Trajectory Graph</h2>
          <p className="text-xs text-muted mt-0.5">Chronological value progression across bookings and active quotations</p>
        </div>
        <div className="inline-flex rounded-xl bg-canvas border border-border p-0.5 text-[11px] font-semibold">
          <button
            type="button"
            onClick={() => { setMode('cumulative'); setHoveredIdx(null); }}
            className={`px-2.5 py-1 rounded-lg transition-colors ${
              mode === 'cumulative' ? 'bg-marigold text-white' : 'text-muted hover:text-ink'
            }`}
          >
            Cumulative Curve
          </button>
          <button
            type="button"
            onClick={() => { setMode('transactions'); setHoveredIdx(null); }}
            className={`px-2.5 py-1 rounded-lg transition-colors ${
              mode === 'transactions' ? 'bg-marigold text-white' : 'text-muted hover:text-ink'
            }`}
          >
            Orders &amp; Quotes
          </button>
        </div>
      </div>

      {coords.length === 0 ? (
        <div className="h-56 flex items-center justify-center text-xs text-muted border border-dashed border-border rounded-xl">
          No booking or quotation trend records yet.
        </div>
      ) : (
        <>
          <div className="bg-canvas border border-border/80 rounded-xl p-3">
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-56 overflow-visible" role="img" aria-label="Revenue trend area and line graph">
              <defs>
                <linearGradient id="areaGradTerracotta" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#5B1A2B" stopOpacity="0.22" />
                  <stop offset="65%" stopColor="#D97706" stopOpacity="0.08" />
                  <stop offset="100%" stopColor="#5B1A2B" stopOpacity="0.0" />
                </linearGradient>
                <linearGradient id="lineGradBrand" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#5B1A2B" />
                  <stop offset="100%" stopColor="#D97706" />
                </linearGradient>
              </defs>

              {yTicks.map((t) => {
                const yPos = padT + plotH - t * plotH;
                const valLabel = compactINR(Math.round(maxVal * t));
                return (
                  <g key={t}>
                    <line
                      x1={padL}
                      y1={yPos}
                      x2={W - padR}
                      y2={yPos}
                      stroke="#EADCCB"
                      strokeDasharray="3 4"
                      strokeWidth="1"
                    />
                    <text x={padL - 8} y={yPos + 4} textAnchor="end" fill="#735960" fontSize="10" fontFamily="monospace">
                      {valLabel}
                    </text>
                  </g>
                );
              })}

              {coords.length > 1 && <path d={areaPath} fill="url(#areaGradTerracotta)" />}
              {coords.length > 1 && (
                <path
                  d={linePath}
                  fill="none"
                  stroke="url(#lineGradBrand)"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              )}

              {coords.map((pt, idx) => {
                const active = activePoint?.label === pt.label && idx === (hoveredIdx ?? coords.length - 1);
                return (
                  <g
                    key={`${pt.label}-${idx}`}
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredIdx(idx)}
                  >
                    <line
                      x1={pt.x}
                      y1={padT}
                      x2={pt.x}
                      y2={padT + plotH}
                      stroke={active ? 'rgba(249,115,22,0.35)' : 'transparent'}
                      strokeDasharray="3 3"
                    />
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={active ? 7 : 5}
                      fill={pt.kind === 'Quotation' ? '#D97706' : '#5B1A2B'}
                      stroke="#FFFFFF"
                      strokeWidth="2"
                    />
                    <text
                      x={pt.x}
                      y={pt.y - 12}
                      textAnchor="middle"
                      fill={active ? '#D97706' : '#E2E8F0'}
                      fontSize="10"
                      fontWeight="600"
                      fontFamily="monospace"
                    >
                      {compactINR(pt.val)}
                    </text>
                    <text x={pt.x} y={H - 18} textAnchor="middle" fill="#5C434A" fontSize="10" fontWeight="600">
                      {pt.dateLabel}
                    </text>
                    <text x={pt.x} y={H - 5} textAnchor="middle" fill="#8C7E73" fontSize="9">
                      {shortLabel(pt.label, 14)}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {activePoint && (
            <div className="bg-surface-elevated border border-border/80 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${activePoint.kind === 'Quotation' ? 'bg-marigold' : 'bg-marigold-light'}`} />
                <span className="font-mono font-semibold text-ink">{activePoint.label}</span>
                <span className="text-muted">({activePoint.dateLabel})</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] uppercase bg-sand text-marigold-dark border border-marigold/30">
                  {activePoint.kind} · {activePoint.status}
                </span>
              </div>
              <span className="font-mono font-bold text-marigold-dark tabular-nums">{formatINR(activePoint.val)}</span>
            </div>
          )}
        </>
      )}
    </div>
  );
}

/** Vertical Column Bar Graph + Toggleable Rank View for Category Tariffs */
export function CategoryRateBarChart({ categories }: { categories: CategoryMetricRow[] }) {
  const [view, setView] = useState<'column' | 'horizontal'>('column');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const sorted = [...categories]
    .sort((a, b) => (b.avg_price_paise || 0) - (a.avg_price_paise || 0))
    .slice(0, 8);
  const maxRate = Math.max(...sorted.map((c) => c.avg_price_paise || 0), 1);

  const W = 560;
  const H = 225;
  const padL = 54;
  const padR = 16;
  const padT = 22;
  const padB = 46;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const yTicks = [0, 0.25, 0.5, 0.75, 1];
  const slotW = sorted.length > 0 ? plotW / sorted.length : plotW;
  const barW = Math.min(38, Math.max(20, slotW * 0.52));

  const inspected = hoveredIdx !== null && sorted[hoveredIdx] ? sorted[hoveredIdx] : sorted[0];

  return (
    <div className="bg-surface border border-border rounded-2xl p-5 space-y-4 shadow-soft">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-serif font-medium text-ink">Category Base Rate &amp; Supply Graph</h2>
          <p className="text-xs text-muted mt-0.5">Vertical tariff distribution and listing counts by vertical</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-xl bg-canvas border border-border p-0.5 text-[11px] font-semibold">
            <button
              type="button"
              onClick={() => setView('column')}
              className={`px-2.5 py-1 rounded-lg transition-colors ${view === 'column' ? 'bg-marigold text-white' : 'text-muted hover:text-ink'}`}
            >
              Column Graph
            </button>
            <button
              type="button"
              onClick={() => setView('horizontal')}
              className={`px-2.5 py-1 rounded-lg transition-colors ${view === 'horizontal' ? 'bg-marigold text-white' : 'text-muted hover:text-ink'}`}
            >
              Rank Bars
            </button>
          </div>
          <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-marigold-soft text-marigold-dark border border-marigold/30">
            {categories.length} Verticals
          </span>
        </div>
      </div>

      {sorted.length === 0 ? (
        <div className="h-56 flex items-center justify-center text-xs text-muted border border-dashed border-border rounded-xl">
          No active category listings available.
        </div>
      ) : view === 'column' ? (
        <>
          <div className="bg-canvas border border-border/80 rounded-xl p-3">
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-56 overflow-visible" role="img" aria-label="Category base rate vertical column graph">
              <defs>
                <linearGradient id="colGradAAYOJAN" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#D97706" />
                  <stop offset="50%" stopColor="#D97706" />
                  <stop offset="100%" stopColor="#2A171C" />
                </linearGradient>
                <linearGradient id="colGradHover" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#D97706" />
                  <stop offset="100%" stopColor="#5B1A2B" />
                </linearGradient>
              </defs>

              {yTicks.map((t) => {
                const y = padT + plotH - t * plotH;
                return (
                  <g key={t}>
                    <line x1={padL} y1={y} x2={W - padR} y2={y} stroke="#EADCCB" strokeDasharray="3 4" />
                    <text x={padL - 8} y={y + 4} textAnchor="end" fill="#735960" fontSize="10" fontFamily="monospace">
                      {compactINR(Math.round(maxRate * t))}
                    </text>
                  </g>
                );
              })}

              {sorted.map((cat, idx) => {
                const rate = Math.round(cat.avg_price_paise || 0);
                const rawH = (rate / maxRate) * plotH;
                const barH = Math.max(rawH, 6);
                const x = padL + idx * slotW + (slotW - barW) / 2;
                const y = padT + plotH - barH;
                const isHover = hoveredIdx === idx;
                const name = cat.category_name || 'Other';
                return (
                  <g
                    key={name}
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredIdx(idx)}
                  >
                    <rect
                      x={x}
                      y={y}
                      width={barW}
                      height={barH}
                      rx={6}
                      fill={isHover ? 'url(#colGradHover)' : 'url(#colGradAAYOJAN)'}
                      opacity={hoveredIdx !== null && !isHover ? 0.65 : 1}
                    />
                    <text
                      x={x + barW / 2}
                      y={y - 6}
                      textAnchor="middle"
                      fill={isHover ? '#D97706' : '#CBD5E1'}
                      fontSize="9.5"
                      fontWeight="600"
                      fontFamily="monospace"
                    >
                      {compactINR(rate)}
                    </text>
                    <text x={x + barW / 2} y={H - 22} textAnchor="middle" fill="#2A171C" fontSize="10" fontWeight="600">
                      {shortLabel(name, 9)}
                    </text>
                    <text x={x + barW / 2} y={H - 8} textAnchor="middle" fill="#8C7E73" fontSize="9">
                      {cat.services} list
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {inspected && (
            <div className="bg-surface-elevated border border-border/80 rounded-xl px-4 py-2.5 flex items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-semibold text-ink truncate">{inspected.category_name}</span>
                <span className="px-2 py-0.5 rounded bg-sand text-muted text-[10px] border border-border shrink-0">
                  {inspected.services} active {inspected.services === 1 ? 'listing' : 'listings'}
                </span>
              </div>
              <span className="font-mono font-bold text-marigold-dark tabular-nums shrink-0">
                {formatINR(Math.round(inspected.avg_price_paise || 0))} avg
              </span>
            </div>
          )}
        </>
      ) : (
        <div className="space-y-3">
          {sorted.map((cat, idx) => {
            const name = cat.category_name || 'Uncategorized';
            const rate = Math.round(cat.avg_price_paise || 0);
            const pct = Math.max(Math.round((rate / maxRate) * 100), 3);
            return (
              <div key={name} className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-medium text-ink truncate">{name}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-surface-elevated text-muted border border-border shrink-0">
                      {cat.services} {cat.services === 1 ? 'listing' : 'listings'}
                    </span>
                  </div>
                  <span className={`font-mono font-semibold tabular-nums shrink-0 ${idx === 0 ? 'text-marigold-dark' : 'text-marigold-dark'}`}>
                    {formatINR(rate)}
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-canvas border border-border/60 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#5B1A2B] via-[#D97706] to-[#D97706]"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/** Segmented Donut Diagram without dead vertical space */
export function BookingFunnelChart({ rows }: { rows: BookingStatusRow[] }) {
  const safeRows = rows.filter((r) => (r.count ?? 0) > 0 || (r.volume_paise ?? 0) > 0);
  const totalOrders = safeRows.reduce((s, r) => s + (r.count ?? 0), 0);
  const totalVolume = safeRows.reduce((s, r) => s + (r.volume_paise ?? 0), 0);
  const avgOrder = totalOrders > 0 ? Math.round(totalVolume / totalOrders) : 0;

  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  let offsetAcc = 0;

  const segments = safeRows.map((row, idx) => {
    const statusKey = (row._id || 'other').toLowerCase();
    const style = STATUS_COLORS[statusKey] ?? {
      stroke: FALLBACK_PALETTE[idx % FALLBACK_PALETTE.length],
      dot: 'bg-sky-400',
      label: statusKey.replace(/_/g, ' '),
    };
    const metricValue = totalVolume > 0 ? row.volume_paise || 0 : row.count || 0;
    const totalBase = totalVolume > 0 ? totalVolume : Math.max(totalOrders, 1);
    const ratio = metricValue / totalBase;
    const dash = ratio * circumference;
    const currentOffset = offsetAcc;
    offsetAcc += dash;
    return {
      key: statusKey,
      label: style.label,
      stroke: style.stroke,
      dot: style.dot,
      count: row.count ?? 0,
      volumePaise: row.volume_paise ?? 0,
      pct: Math.round(ratio * 100),
      dashArray: `${Math.max(dash - 2, 0)} ${circumference}`,
      dashOffset: -currentOffset,
    };
  });

  return (
    <div className="bg-surface border border-border rounded-2xl p-5 space-y-4 shadow-soft">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-serif font-medium text-ink">Booking Funnel &amp; Status Split</h2>
          <p className="text-xs text-muted mt-0.5">Contract value share across lifecycle stages</p>
        </div>
        <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-marigold-soft text-marigold-dark border border-marigold/30">
          {totalOrders} Orders
        </span>
      </div>

      {segments.length === 0 ? (
        <div className="h-44 flex items-center justify-center text-xs text-muted border border-dashed border-border rounded-xl">
          No booking telemetry recorded yet.
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center py-2">
            <div className="sm:col-span-5 flex items-center justify-center">
              <div className="relative w-40 h-40">
                <svg viewBox="0 0 144 144" className="w-full h-full -rotate-90" role="img" aria-label="Booking funnel volume donut chart">
                  <circle cx="72" cy="72" r={radius} fill="none" stroke="#EADCCB" strokeWidth="16" />
                  {segments.map((seg) => (
                    <circle
                      key={seg.key}
                      cx="72"
                      cy="72"
                      r={radius}
                      fill="none"
                      stroke={seg.stroke}
                      strokeWidth="16"
                      strokeDasharray={seg.dashArray}
                      strokeDashoffset={seg.dashOffset}
                      strokeLinecap="round"
                    />
                  ))}
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3">
                  <span className="text-[10px] uppercase tracking-wider text-muted font-semibold">Volume</span>
                  <span className="text-sm font-serif font-medium text-ink tabular-nums mt-0.5">{formatINR(totalVolume)}</span>
                </div>
              </div>
            </div>

            <div className="sm:col-span-7 space-y-2.5">
              {segments.map((seg) => (
                <div key={seg.key} className="bg-surface-elevated border border-border/80 rounded-xl px-3.5 py-2.5 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-2 font-semibold text-ink capitalize">
                      <span className={`w-2.5 h-2.5 rounded-full ${seg.dot}`} />
                      {seg.label}
                    </span>
                    <span className="font-mono font-semibold text-ink tabular-nums">{formatINR(seg.volumePaise)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-1.5 rounded-full bg-sand overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${Math.max(seg.pct, 4)}%`, backgroundColor: seg.stroke }}
                      />
                    </div>
                    <span className="text-[11px] text-muted tabular-nums w-20 text-right">
                      {seg.count} ({seg.pct}%)
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-border/70 text-center">
            <div className="bg-canvas rounded-xl p-2.5 border border-border/60">
              <p className="text-[10px] uppercase text-muted">Avg Order Value</p>
              <p className="text-sm font-serif font-medium text-ink tabular-nums mt-0.5">{formatINR(avgOrder)}</p>
            </div>
            <div className="bg-canvas rounded-xl p-2.5 border border-border/60">
              <p className="text-[10px] uppercase text-muted">Confirmed Value</p>
              <p className="text-sm font-bold text-verified tabular-nums mt-0.5">
                {formatINR(segments.find((s) => s.key === 'confirmed')?.volumePaise || 0)}
              </p>
            </div>
            <div className="bg-canvas rounded-xl p-2.5 border border-border/60">
              <p className="text-[10px] uppercase text-muted">Completed Value</p>
              <p className="text-sm font-bold text-marigold-dark tabular-nums mt-0.5">
                {formatINR(segments.find((s) => s.key === 'completed')?.volumePaise || 0)}
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

/** Dual-Metric Vendor Rating, Review Volume & Starting Price Column Graph */
export function VendorPerformanceGraph({ vendors }: { vendors: VendorMetricRow[] }) {
  const [metric, setMetric] = useState<'reviews' | 'tariff'>('reviews');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const items = [...vendors].sort((a, b) =>
    metric === 'reviews'
      ? (b.rating_count || 0) - (a.rating_count || 0)
      : (b.starting_price_paise || 0) - (a.starting_price_paise || 0)
  );

  const maxVal = Math.max(
    ...items.map((v) => (metric === 'reviews' ? v.rating_count || 0 : v.starting_price_paise || 0)),
    1
  );

  const W = 560;
  const H = 225;
  const padL = 52;
  const padR = 16;
  const padT = 22;
  const padB = 46;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const slotW = items.length > 0 ? plotW / items.length : plotW;
  const barW = Math.min(36, Math.max(18, slotW * 0.52));
  const yTicks = [0, 0.25, 0.5, 0.75, 1];

  const activeVendor = hoveredIdx !== null && items[hoveredIdx] ? items[hoveredIdx] : items[0];

  return (
    <div className="bg-surface border border-border rounded-2xl p-5 space-y-4 shadow-soft">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-serif font-medium text-ink">Vendor Benchmark &amp; Engagement Graph</h2>
          <p className="text-xs text-muted mt-0.5">Live vendor review volume, star ratings, and starting packages</p>
        </div>
        <div className="inline-flex rounded-xl bg-canvas border border-border p-0.5 text-[11px] font-semibold">
          <button
            type="button"
            onClick={() => { setMetric('reviews'); setHoveredIdx(null); }}
            className={`px-2.5 py-1 rounded-lg transition-colors ${metric === 'reviews' ? 'bg-marigold text-white' : 'text-muted hover:text-ink'}`}
          >
            Reviews &amp; ★
          </button>
          <button
            type="button"
            onClick={() => { setMetric('tariff'); setHoveredIdx(null); }}
            className={`px-2.5 py-1 rounded-lg transition-colors ${metric === 'tariff' ? 'bg-marigold text-white' : 'text-muted hover:text-ink'}`}
          >
            Starting Price
          </button>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="h-56 flex items-center justify-center text-xs text-muted border border-dashed border-border rounded-xl">
          No vendor benchmark telemetry yet.
        </div>
      ) : (
        <>
          <div className="bg-canvas border border-border/80 rounded-xl p-3">
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-56 overflow-visible" role="img" aria-label="Vendor benchmark column graph">
              <defs>
                <linearGradient id="vendorBarGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2A171C" />
                  <stop offset="100%" stopColor="#735960" />
                </linearGradient>
                <linearGradient id="vendorPendingGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#D97706" />
                  <stop offset="100%" stopColor="#A84F04" />
                </linearGradient>
              </defs>

              {yTicks.map((t) => {
                const y = padT + plotH - t * plotH;
                const label =
                  metric === 'reviews'
                    ? `${Math.round(maxVal * t)}`
                    : compactINR(Math.round(maxVal * t));
                return (
                  <g key={t}>
                    <line x1={padL} y1={y} x2={W - padR} y2={y} stroke="#EADCCB" strokeDasharray="3 4" />
                    <text x={padL - 8} y={y + 4} textAnchor="end" fill="#735960" fontSize="10" fontFamily="monospace">
                      {label}
                    </text>
                  </g>
                );
              })}

              {items.map((v, idx) => {
                const rawVal = metric === 'reviews' ? v.rating_count || 0 : v.starting_price_paise || 0;
                const barH = Math.max((rawVal / maxVal) * plotH, 4);
                const x = padL + idx * slotW + (slotW - barW) / 2;
                const y = padT + plotH - barH;
                const isApproved = v.verification_status === 'approved';
                const isHover = hoveredIdx === idx;
                const topLabel =
                  metric === 'reviews'
                    ? `${v.rating_count || 0} (★${(v.average_rating || 0).toFixed(1)})`
                    : compactINR(rawVal);

                return (
                  <g key={v._id || v.display_name || idx} className="cursor-pointer" onMouseEnter={() => setHoveredIdx(idx)}>
                    <rect
                      x={x}
                      y={y}
                      width={barW}
                      height={barH}
                      rx={6}
                      fill={isApproved ? 'url(#vendorBarGrad)' : 'url(#vendorPendingGrad)'}
                      opacity={hoveredIdx !== null && !isHover ? 0.65 : 1}
                    />
                    <text
                      x={x + barW / 2}
                      y={y - 6}
                      textAnchor="middle"
                      fill={isHover ? '#D97706' : '#CBD5E1'}
                      fontSize="9"
                      fontWeight="600"
                      fontFamily="monospace"
                    >
                      {topLabel}
                    </text>
                    <text x={x + barW / 2} y={H - 22} textAnchor="middle" fill="#2A171C" fontSize="10" fontWeight="600">
                      {shortLabel(v.display_name || 'Vendor', 9)}
                    </text>
                    <text x={x + barW / 2} y={H - 8} textAnchor="middle" fill={isApproved ? '#0F6E52' : '#FBBF24'} fontSize="8.5">
                      {isApproved ? 'approved' : (v.verification_status || 'pending').replace('_', ' ')}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {activeVendor && (
            <div className="bg-surface-elevated border border-border/80 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-ink">{activeVendor.display_name}</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-gold-soft text-[#7A5414] border border-gold/35">
                  ★ {Number(activeVendor.average_rating || 0).toFixed(1)} ({activeVendor.rating_count || 0} reviews)
                </span>
              </div>
              <span className="font-mono font-semibold text-ink tabular-nums">
                Starts {formatINR(activeVendor.starting_price_paise || 0)}
              </span>
            </div>
          )}
        </>
      )}
    </div>
  );
}

/** Marketplace Demand-to-Order Funnel Diagram + City Supply & KYC Pipeline */
export function SupplyPipelineDiagrams({
  approvedVendors,
  totalVendors,
  pendingVerifications,
  cities,
  eventsCount = 0,
  quotationsCount = 0,
  bookingsCount = 0,
  completedBookingsCount = 0,
}: {
  approvedVendors: number;
  totalVendors: number;
  pendingVerifications: number;
  cities: CityMetricRow[];
  eventsCount?: number;
  quotationsCount?: number;
  bookingsCount?: number;
  completedBookingsCount?: number;
}) {
  const safeTotal = Math.max(totalVendors, 1);
  const approvedPct = Math.round((approvedVendors / safeTotal) * 100);
  const pendingPct = Math.round((pendingVerifications / safeTotal) * 100);
  const otherCount = Math.max(totalVendors - approvedVendors - pendingVerifications, 0);

  const ringRadius = 42;
  const ringCirc = 2 * Math.PI * ringRadius;
  const approvedDash = (approvedPct / 100) * ringCirc;
  const maxCityVendors = Math.max(...cities.map((c) => c.vendors || 0), 1);

  const funnelStages = [
    { label: 'Events Planned', count: eventsCount, color: 'from-[#2A171C] to-[#735960]' },
    { label: 'Quotations Sent', count: quotationsCount, color: 'from-[#5B1A2B] to-[#D97706]' },
    { label: 'Bookings Locked', count: bookingsCount, color: 'from-[#D97706] to-[#D97706]' },
    { label: 'Orders Completed', count: completedBookingsCount, color: 'from-[#0F6E52] to-[#0F6E52]' },
  ];
  const maxFunnel = Math.max(...funnelStages.map((f) => f.count), 1);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Vendor KYC Approval Gauge */}
      <div className="bg-surface border border-border rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-soft">
        <div className="flex items-center gap-4">
          <div className="relative w-24 h-24 shrink-0">
            <svg viewBox="0 0 112 112" className="w-full h-full -rotate-90" role="img" aria-label="Vendor KYC approval rate gauge">
              <circle cx="56" cy="56" r={ringRadius} fill="none" stroke="#EADCCB" strokeWidth="12" />
              <circle
                cx="56"
                cy="56"
                r={ringRadius}
                fill="none"
                stroke="url(#kycGaugeGrad)"
                strokeWidth="12"
                strokeDasharray={`${approvedDash} ${ringCirc}`}
                strokeLinecap="round"
              />
              <defs>
                <linearGradient id="kycGaugeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#0F6E52" />
                  <stop offset="100%" stopColor="#0F6E52" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-base font-serif font-medium text-ink tabular-nums">{approvedPct}%</span>
              <span className="text-[9px] text-muted uppercase">Verified</span>
            </div>
          </div>

          <div>
            <h2 className="text-sm font-serif font-medium text-ink">Vendor KYC Gauge</h2>
            <p className="text-xs text-muted mt-0.5">Readiness across {totalVendors} studios</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="bg-surface-elevated border border-emerald-500/25 rounded-xl p-2">
            <p className="text-base font-bold text-verified tabular-nums">{approvedVendors}</p>
            <p className="text-[10px] text-muted uppercase">Approved</p>
          </div>
          <div className="bg-surface-elevated border border-amber-500/25 rounded-xl p-2">
            <p className="text-base font-bold text-amber-300 tabular-nums">{pendingVerifications}</p>
            <p className="text-[10px] text-muted uppercase">Queue</p>
          </div>
          <div className="bg-surface-elevated border border-border rounded-xl p-2">
            <p className="text-base font-bold text-ink tabular-nums">{otherCount}</p>
            <p className="text-[10px] text-muted uppercase">Other</p>
          </div>
        </div>
        <div className="h-2 rounded-full bg-sand overflow-hidden flex">
          <div className="bg-emerald-400 h-full" style={{ width: `${approvedPct}%` }} />
          <div className="bg-amber-400 h-full" style={{ width: `${pendingPct}%` }} />
        </div>
      </div>

      {/* City Supply Density & Rating */}
      <div className="bg-surface border border-border rounded-2xl p-5 space-y-3.5 shadow-soft">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-serif font-medium text-ink">City Supply &amp; Quality</h2>
            <p className="text-xs text-muted mt-0.5">Approved hubs &amp; star scores</p>
          </div>
          <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-verified border border-emerald-500/30">
            {cities.length} {cities.length === 1 ? 'Hub' : 'Hubs'}
          </span>
        </div>

        {cities.length === 0 ? (
          <p className="text-xs text-muted py-4">No approved city supply data available.</p>
        ) : (
          <div className="space-y-3">
            {cities.map((city, i) => {
              const cityName = city._id || 'Unassigned';
              const widthPct = Math.max(Math.round(((city.vendors || 0) / maxCityVendors) * 100), 10);
              const rating = Number(city.avg_rating || 0);
              return (
                <div key={`${cityName}-${i}`} className="bg-surface-elevated border border-border/80 rounded-xl p-3 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-ink">{cityName}</span>
                    <div className="flex items-center gap-2 tabular-nums">
                      <span className="text-marigold-dark font-semibold">{city.vendors} Vendors</span>
                      <span className="px-2 py-0.5 rounded-md bg-gold-soft text-[#7A5414] border border-gold/35 font-semibold">
                        ★ {rating.toFixed(2)}
                      </span>
                    </div>
                  </div>
                  <div className="h-2 rounded-full bg-sand overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#2A171C] via-[#5B1A2B] to-[#D97706]"
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Event-to-Order Funnel Diagram */}
      <div className="bg-surface border border-border rounded-2xl p-5 space-y-3.5 shadow-soft">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-serif font-medium text-ink">Conversion Funnel</h2>
            <p className="text-xs text-muted mt-0.5">Event planning to locked booking steps</p>
          </div>
          <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-sky-500/15 text-ink border border-sky-400/30">
            Live Funnel
          </span>
        </div>

        <div className="space-y-2.5">
          {funnelStages.map((stage) => {
            const pct = Math.max(Math.round((stage.count / maxFunnel) * 100), stage.count > 0 ? 18 : 6);
            return (
              <div key={stage.label} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-ink font-medium">{stage.label}</span>
                  <span className="font-mono font-serif font-medium text-ink tabular-nums">{stage.count}</span>
                </div>
                <div className="h-3 rounded-lg bg-sand border border-border/60 overflow-hidden p-0.5">
                  <div
                    className={`h-full rounded-md bg-gradient-to-r ${stage.color} transition-all duration-500`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
