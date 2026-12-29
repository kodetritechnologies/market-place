'use client';

import React, { useEffect, useState } from 'react';
import { adminService } from '@/services/admin/admin.service';
import { formatDateTimeIN, formatINR } from '@/lib/admin/format';
import { AdminStatusBadge } from '@/components/admin/ui/UiPrimitives';
import { AdminDataTable } from '@/components/admin/tables/AdminDataTable';

export default function AdminBookingsPage() {
  const [tab, setTab] = useState<'bookings' | 'events' | 'quotations'>('bookings');
  const [bookings, setBookings] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [quotations, setQuotations] = useState<any[]>([]);

  useEffect(() => {
    Promise.all([adminService.listBookings(), adminService.listEvents(), adminService.listQuotations()])
      .then(([b, e, q]) => {
        setBookings(b.items ?? []);
        setEvents(e.items ?? []);
        setQuotations(q.items ?? []);
      })
      .catch(() => null);
  }, []);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-ink">Events, Bookings &amp; Quotations</h1>
        <p className="text-xs text-muted">Full commercial pipeline across customer celebrations and itemized studio quotes</p>
      </div>

      <div className="flex gap-2">
        {(['bookings', 'events', 'quotations'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold capitalize ${tab === t ? 'bg-accent text-white' : 'bg-surface border border-border text-muted'}`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'bookings' && (
        <AdminDataTable
          rows={bookings}
          columns={[
            { key: 'booking_number', header: 'Order #' },
            { key: 'booking_source', header: 'Source' },
            { key: 'event_date', header: 'Event Date', render: (r) => formatDateTimeIN(r.event_date) },
            { key: 'total', header: 'Total / Paid', render: (r) => `${formatINR(r.payment_summary?.total_paise)} / ${formatINR(r.payment_summary?.paid_paise)}` },
            { key: 'booking_status', header: 'Status', render: (r) => <AdminStatusBadge status={r.booking_status} /> },
          ]}
        />
      )}

      {tab === 'events' && (
        <AdminDataTable
          rows={events}
          columns={[
            { key: 'event_name', header: 'Event Title' },
            { key: 'event_type', header: 'Type' },
            { key: 'city_name', header: 'City' },
            { key: 'guest_count', header: 'Guests' },
            { key: 'budget_paise', header: 'Budget', render: (r) => formatINR(r.budget_paise) },
            { key: 'status', header: 'Status', render: (r) => <AdminStatusBadge status={r.status} /> },
          ]}
        />
      )}

      {tab === 'quotations' && (
        <AdminDataTable
          rows={quotations}
          columns={[
            { key: 'quotation_number', header: 'Quote #' },
            { key: 'revision_number', header: 'Rev' },
            { key: 'total_paise', header: 'Quoted Total', render: (r) => formatINR(r.total_paise) },
            { key: 'advance_required_paise', header: 'Advance', render: (r) => formatINR(r.advance_required_paise) },
            { key: 'quotation_status', header: 'Status', render: (r) => <AdminStatusBadge status={r.quotation_status} /> },
          ]}
        />
      )}
    </div>
  );
}
