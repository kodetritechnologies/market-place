'use client';

import React, { useEffect, useState } from 'react';
import { adminService } from '@/services/admin/admin.service';
import { formatDateTimeIN } from '@/lib/admin/format';
import { AdminDataTable } from '@/components/admin/tables/AdminDataTable';

export default function AdminAuditPage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [roles, setRoles] = useState<any[]>([]);

  useEffect(() => {
    Promise.all([adminService.listAuditLogs(), adminService.listRoles()])
      .then(([l, r]) => {
        setLogs(l.items ?? []);
        setRoles(r ?? []);
      })
      .catch(() => null);
  }, []);

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <span className="eyebrow">Trust &amp; Governance</span>
        <h1 className="font-serif text-2xl sm:text-3xl font-medium text-ink">Immutable Audit Logs &amp; RBAC Roles</h1>
        <p className="text-xs text-muted">
          Every verification decision, payout, booking transition, and configuration change is tracked here
        </p>
      </div>

      <div className="space-y-3">
        <h2 className="font-serif text-base font-medium text-ink">Recent Audit Trail</h2>
        <AdminDataTable
          rows={logs}
          columns={[
            { key: 'timestamp', header: 'Timestamp', render: (r) => formatDateTimeIN(r.timestamp) },
            { key: 'action', header: 'Action', render: (r) => <span className="font-mono font-semibold text-marigold-dark">{r.action}</span> },
            { key: 'actor_role', header: 'Actor Role' },
            { key: 'entity_type', header: 'Entity', render: (r) => `${r.entity_type} (${r.entity_id})` },
          ]}
        />
      </div>

      <div className="space-y-3">
        <h2 className="font-serif text-base font-medium text-ink">RBAC Roles &amp; Permissions Matrix</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {roles.map((r) => (
            <div key={r._id} className="bg-surface border border-border rounded-2xl p-5 space-y-3 text-xs shadow-soft">
              <div className="flex justify-between items-center gap-2">
                <span className="font-serif text-base font-medium text-ink">{r.display_name}</span>
                <span className="px-2.5 py-0.5 rounded-full bg-surface-elevated border border-border font-mono text-[11px] text-muted">
                  {r.scope}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {r.permissions?.map((p: string) => (
                  <span
                    key={p}
                    className="px-2 py-0.5 rounded-md bg-marigold-soft text-marigold-dark border border-marigold/30 font-mono text-[11px]"
                  >
                    {p}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
