'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { adminService } from '@/services/admin/admin.service';
import { formatINR } from '@/lib/admin/format';
import { AdminAlert, AdminStatusBadge } from '@/components/admin/ui/UiPrimitives';
import { AdminDataTable } from '@/components/admin/tables/AdminDataTable';

export default function AdminVendorsPage() {
  const [vendors, setVendors] = useState<any[]>([]);
  const [q, setQ] = useState('');
  const [alert, setAlert] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await adminService.listVendors(q || undefined);
    setVendors(res.items ?? []);
  }, [q]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink">Vendors &amp; Featured Placements</h1>
          <p className="text-xs text-muted">Manage live storefronts, sponsored placements, and suspension overrides</p>
        </div>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search vendor or city..."
          className="px-3 py-2 rounded-xl border border-border bg-surface text-xs w-64"
        />
      </div>

      {alert && <AdminAlert message={alert} type="success" onClose={() => setAlert(null)} />}

      <AdminDataTable
        rows={vendors}
        columns={[
          { key: 'display_name', header: 'Vendor', render: (r) => <div><p className="font-semibold">{r.display_name}</p><p className="text-[11px] text-muted">{r.primary_city_name}</p></div> },
          { key: 'verification_status', header: 'Verification', render: (r) => <AdminStatusBadge status={r.verification_status} /> },
          { key: 'starting_price_paise', header: 'Starting Price', render: (r) => formatINR(r.starting_price_paise) },
          { key: 'average_rating', header: 'Rating', render: (r) => `${r.average_rating || 0} (${r.rating_count || 0})` },
          {
            key: 'actions',
            header: 'Actions',
            render: (r) => (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    await adminService.toggleFeatured(r._id, !r.is_featured);
                    setAlert(`${r.display_name} ${!r.is_featured ? 'promoted to Sponsored Featured' : 'removed from Featured'}`);
                    await load();
                  }}
                  className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold ${r.is_featured ? 'bg-amber-500/20 border-amber-400/40 text-amber-200' : 'border-border text-muted hover:text-ink'}`}
                >
                  {r.is_featured ? 'Featured (On)' : 'Set Featured'}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await adminService.suspendVendor(r._id, 'Suspended via Admin Vendors Console');
                    setAlert(`${r.display_name} suspended.`);
                    await load();
                  }}
                  className="px-2.5 py-1 rounded-lg border border-rose-500/40 text-rose-300 hover:bg-rose-500/15 text-[11px] font-semibold"
                >
                  Suspend
                </button>
              </div>
            ),
          },
        ]}
      />
    </div>
  );
}
