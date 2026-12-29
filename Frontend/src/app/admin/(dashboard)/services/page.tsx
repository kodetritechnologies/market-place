'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { adminService } from '@/services/admin/admin.service';
import { formatINR } from '@/lib/admin/format';
import { AdminStatusBadge } from '@/components/admin/ui/UiPrimitives';
import { AdminDataTable } from '@/components/admin/tables/AdminDataTable';

export default function AdminServicesPage() {
  const [services, setServices] = useState<any[]>([]);

  const load = useCallback(async () => {
    const res = await adminService.listServices();
    setServices(res.items ?? []);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-ink">Vendor Services Catalog</h1>
        <p className="text-xs text-muted">Audit transparent pricing models, GST disclosures, and active status across studios</p>
      </div>

      <AdminDataTable
        rows={services}
        columns={[
          { key: 'title', header: 'Service', render: (s) => <div><p className="font-semibold">{s.title}</p><p className="text-[11px] text-muted">{s.vendor_name}</p></div> },
          { key: 'pricing_model', header: 'Model' },
          { key: 'base_price_paise', header: 'Base Rate', render: (s) => formatINR(s.base_price_paise) },
          { key: 'tax_rate_bps', header: 'Tax', render: (s) => `${(s.tax_rate_bps / 100).toFixed(0)}% GST` },
          { key: 'status', header: 'Status', render: (s) => <AdminStatusBadge status={s.status} /> },
          {
            key: 'action',
            header: 'Toggle',
            render: (s) => (
              <button
                type="button"
                onClick={async () => {
                  await adminService.updateServiceStatus(s._id, s.status === 'active' ? 'inactive' : 'active');
                  await load();
                }}
                className="px-2.5 py-1 rounded-lg border border-border text-[11px] font-semibold"
              >
                {s.status === 'active' ? 'Disable' : 'Enable'}
              </button>
            ),
          },
        ]}
      />
    </div>
  );
}
