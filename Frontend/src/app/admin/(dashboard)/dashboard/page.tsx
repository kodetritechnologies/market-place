'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { dashboardService } from '@/services/admin/dashboard.service';
import { formatDateTimeIN, formatINR } from '@/lib/admin/format';
import { AdminStatusBadge, StatCard } from '@/components/admin/ui/UiPrimitives';
import {
  BookingAreaLineGraph,
  BookingFunnelChart,
  CategoryRateBarChart,
  SupplyPipelineDiagrams,
  VendorPerformanceGraph,
} from '@/components/admin/analytics/AnalyticsCharts';

export default function AdminDashboardPage() {
  const [telemetry, setTelemetry] = useState<Awaited<ReturnType<typeof dashboardService.getFullTelemetry>> | null>(null);

  useEffect(() => {
    dashboardService.getFullTelemetry().then(setTelemetry).catch(() => null);
  }, []);

  if (!telemetry?.overview) return <div className="text-sm text-muted">Loading overview telemetry...</div>;

  const { overview: data, reports, bookings, vendors, quotations } = telemetry;
  const m = data.metrics;
  const contractedPaise = (reports?.booking_status_breakdown ?? []).reduce(
    (sum: number, row: any) => sum + (row.volume_paise ?? 0),
    0
  );

  return (
    <div className="space-y-6">
      <div className="bg-surface border border-border rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink">Platform Executive Overview</h1>
          <p className="text-xs text-muted mt-0.5">
            Indore Marketplace Liquidity, KYC Pipeline, Category Telemetry &amp; Commission Ledger
          </p>
        </div>
        {m.pending_verifications > 0 && (
          <Link
            href="/verification"
            className="px-4 py-2 rounded-xl bg-orange-500/15 text-orange-300 border border-orange-400/35 hover:bg-orange-500/25 text-xs font-semibold transition-colors shrink-0"
          >
            Review {m.pending_verifications} Pending KYC Submissions &rarr;
          </Link>
        )}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Verified GMV"
          value={formatINR(m.gmv_verified_paise)}
          sub={`Contracted volume: ${formatINR(contractedPaise)}`}
          tone="emerald"
        />
        <StatCard
          label="Commissions Accrued"
          value={formatINR(m.commission_accrued_paise)}
          sub="Platform marketplace fee"
          tone="purple"
        />
        <StatCard
          label="Approved Vendors"
          value={`${m.approved_vendors} / ${m.total_vendors}`}
          sub={`${m.pending_verifications} in KYC queue`}
          tone="orange"
        />
        <StatCard
          label="Bookings Confirmed / Done"
          value={m.confirmed_bookings + m.completed_bookings}
          sub={`${m.total_bookings} total orders`}
          tone="sky"
        />
        <StatCard label="Total Users" value={m.total_users} sub="Customers, vendors & ops" tone="purple" />
        <StatCard label="Active Events" value={m.total_events} sub="Planned workspaces" tone="sky" />
        <StatCard label="Open Disputes" value={m.open_disputes} sub="Escalations requiring review" tone="orange" />
        <StatCard label="Support Tickets" value={m.open_support_tickets} sub="Open help desk queue" tone="emerald" />
      </div>

      {/* Executive Trajectory & Category Graphs */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <BookingAreaLineGraph bookings={bookings} quotations={quotations} />
        <CategoryRateBarChart categories={reports?.category_breakdown ?? []} />
      </div>

      {/* Booking Donut & Vendor Rating Benchmark */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <BookingFunnelChart rows={reports?.booking_status_breakdown ?? []} />
        <VendorPerformanceGraph vendors={vendors} />
      </div>

      <SupplyPipelineDiagrams
        approvedVendors={m.approved_vendors ?? 0}
        totalVendors={m.total_vendors ?? 0}
        pendingVerifications={m.pending_verifications ?? 0}
        cities={reports?.city_breakdown ?? []}
        eventsCount={m.total_events ?? 0}
        quotationsCount={quotations.length}
        bookingsCount={m.total_bookings ?? bookings.length}
        completedBookingsCount={m.completed_bookings ?? 0}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-surface border border-border rounded-2xl p-5 space-y-3 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-sm text-ink">Recent Bookings</h2>
            <Link href="/bookings" className="text-[11px] font-semibold text-accent-light hover:underline">
              View All &rarr;
            </Link>
          </div>
          <div className="space-y-2">
            {data.recent_bookings?.map((b: any) => (
              <div
                key={b._id}
                className="flex justify-between items-center text-xs bg-[#161030] border border-border/80 px-3.5 py-2.5 rounded-xl"
              >
                <div>
                  <span className="font-mono font-semibold text-purple-300">{b.booking_number}</span>
                  <span className="ml-2.5 text-slate-300 tabular-nums">{formatINR(b.price_snapshot?.total_paise)}</span>
                </div>
                <AdminStatusBadge status={b.booking_status} />
              </div>
            ))}
          </div>
        </div>

        <div className="bg-surface border border-border rounded-2xl p-5 space-y-3 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-sm text-ink">Latest Governance Audit Trail</h2>
            <Link href="/audit" className="text-[11px] font-semibold text-accent-light hover:underline">
              Audit Logs &rarr;
            </Link>
          </div>
          <div className="space-y-2">
            {data.recent_audit_logs?.map((log: any) => (
              <div
                key={log._id}
                className="flex justify-between items-center text-xs bg-[#161030] border border-border/80 px-3.5 py-2.5 rounded-xl gap-2"
              >
                <div className="min-w-0">
                  <span className="font-mono font-semibold text-ink">{log.action}</span>
                  <span className="ml-2 text-muted">{log.entity_type}</span>
                </div>
                <span className="text-muted shrink-0 tabular-nums">{formatDateTimeIN(log.timestamp)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
