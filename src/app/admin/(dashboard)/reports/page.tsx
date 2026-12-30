'use client';

import React, { useEffect, useState } from 'react';
import { dashboardService } from '@/services/admin/dashboard.service';
import { formatINR } from '@/lib/admin/format';
import { AdminDataTable } from '@/components/admin/tables/AdminDataTable';
import { StatCard } from '@/components/admin/ui/UiPrimitives';
import {
  BookingAreaLineGraph,
  BookingFunnelChart,
  CategoryRateBarChart,
  SupplyPipelineDiagrams,
  VendorPerformanceGraph,
} from '@/components/admin/analytics/AnalyticsCharts';

export default function AdminReportsPage() {
  const [telemetry, setTelemetry] = useState<Awaited<ReturnType<typeof dashboardService.getFullTelemetry>> | null>(null);

  useEffect(() => {
    dashboardService.getFullTelemetry().then(setTelemetry).catch(() => null);
  }, []);

  if (!telemetry?.reports) {
    return <div className="text-sm text-muted">Aggregating analytics reports...</div>;
  }

  const { overview, reports, bookings, vendors, quotations } = telemetry;
  const metrics = overview?.metrics;
  const contractedPaise = (reports.booking_status_breakdown ?? []).reduce(
    (sum: number, row: any) => sum + (row.volume_paise ?? 0),
    0
  );
  const quotedPaise = quotations.reduce((sum: number, q: any) => sum + (q.total_paise ?? 0), 0);
  const ratedVendors = vendors.filter((v: any) => (v.average_rating ?? 0) > 0);
  const avgRating =
    ratedVendors.length > 0
      ? (ratedVendors.reduce((s: number, v: any) => s + (v.average_rating || 0), 0) / ratedVendors.length).toFixed(2)
      : '0.00';
  const totalReviews = vendors.reduce((s: number, v: any) => s + (v.rating_count || 0), 0);
  const peakCategory = [...(reports.category_breakdown ?? [])].sort(
    (a: any, b: any) => (b.avg_price_paise || 0) - (a.avg_price_paise || 0)
  )[0];

  return (
    <div className="space-y-6">
      <div className="bg-surface border border-border rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-soft">
        <div className="space-y-1">
          <span className="eyebrow">Intelligence</span>
          <h1 className="font-serif text-2xl sm:text-3xl font-medium text-ink">Analytics &amp; Liquidity Reports</h1>
          <p className="text-xs text-muted">
            Revenue curves, category column graphs, vendor review benchmarks, conversion funnels, and raw ledgers
          </p>
        </div>
        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-marigold-soft text-marigold-dark border border-marigold/30 shrink-0 tabular-nums">
          {vendors.length} Vendors · {bookings.length} Orders · {quotations.length} Quotes
        </span>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Contracted Order Volume"
          value={formatINR(contractedPaise)}
          sub={`Across ${bookings.length} booking contracts`}
          tone="verified"
        />
        <StatCard
          label="Quotation Pipeline Value"
          value={formatINR(quotedPaise)}
          sub={`${quotations.length} itemized active quotes`}
          tone="accent"
        />
        <StatCard
          label="Marketplace Rating Index"
          value={`★ ${avgRating}`}
          sub={`${totalReviews} verified client reviews`}
          tone="accent"
        />
        <StatCard
          label="Peak Category Tariff"
          value={formatINR(Math.round(peakCategory?.avg_price_paise || 0))}
          sub={peakCategory?.category_name || 'N/A'}
          tone="neutral"
        />
      </div>

      {/* Interactive Area/Line & Column Graphs */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <BookingAreaLineGraph bookings={bookings} quotations={quotations} />
        <CategoryRateBarChart categories={reports.category_breakdown ?? []} />
      </div>

      {/* Lifecycle Donut & Vendor Benchmark Graph */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <BookingFunnelChart rows={reports.booking_status_breakdown ?? []} />
        <VendorPerformanceGraph vendors={vendors} />
      </div>

      {/* KYC Gauge, City Supply & Funnel */}
      <SupplyPipelineDiagrams
        approvedVendors={metrics?.approved_vendors ?? 0}
        totalVendors={metrics?.total_vendors ?? vendors.length}
        pendingVerifications={metrics?.pending_verifications ?? 0}
        cities={reports.city_breakdown ?? []}
        eventsCount={metrics?.total_events ?? 0}
        quotationsCount={quotations.length}
        bookingsCount={metrics?.total_bookings ?? bookings.length}
        completedBookingsCount={metrics?.completed_bookings ?? 0}
      />

      <div className="space-y-3">
        <h2 className="font-serif text-base font-medium text-ink">City Vendor Density</h2>
        <AdminDataTable
          rows={reports.city_breakdown ?? []}
          columns={[
            { key: '_id', header: 'City' },
            { key: 'vendors', header: 'Approved Vendors' },
            { key: 'avg_rating', header: 'Avg Rating', render: (r) => Number(r.avg_rating || 0).toFixed(2) },
          ]}
        />
      </div>

      <div className="space-y-3">
        <h2 className="font-serif text-base font-medium text-ink">Category Pricing &amp; Supply</h2>
        <AdminDataTable
          rows={reports.category_breakdown ?? []}
          columns={[
            { key: 'category_name', header: 'Category' },
            { key: 'services', header: 'Active Listings' },
            { key: 'avg_price_paise', header: 'Avg Base Rate', render: (r) => formatINR(Math.round(r.avg_price_paise || 0)) },
          ]}
        />
      </div>

      <div className="space-y-3">
        <h2 className="font-serif text-base font-medium text-ink">Booking Funnel by Status</h2>
        <AdminDataTable
          rows={reports.booking_status_breakdown ?? []}
          columns={[
            { key: '_id', header: 'Booking Status' },
            { key: 'count', header: 'Orders' },
            { key: 'volume_paise', header: 'Contract Volume', render: (r) => formatINR(r.volume_paise) },
          ]}
        />
      </div>
    </div>
  );
}
