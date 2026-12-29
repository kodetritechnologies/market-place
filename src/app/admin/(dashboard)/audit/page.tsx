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
      <div>
        <h1 className="text-2xl font-bold text-ink">Immutable Audit Logs &amp; RBAC Roles</h1>
        <p className="text-xs text-muted">Every verification decision, payout, booking transition, and configuration change is tracked here</p>
      </div>

      <div className="space-y-3">
        <h2 className="font-bold text-sm">Recent Audit Trail</h2>
        <AdminDataTable
          rows={logs}
          columns={[
            { key: 'timestamp', header: 'Timestamp', render: (r) => formatDateTimeIN(r.timestamp) },
            { key: 'action', header: 'Action', render: (r) => <span className="font-mono font-semibold text-accent">{r.action}</span> },
            { key: 'actor_role', header: 'Actor Role' },
            { key: 'entity_type', header: 'Entity', render: (r) => `${r.entity_type} (${r.entity_id})` },
          ]}
        />
      </div>

      <div className="space-y-3">
        <h2 className="font-bold text-sm">RBAC Roles &amp; Permissions Matrix</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {roles.map((r) => (
            <div key={r._id} className="bg-surface border border-border rounded-xl p-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="font-bold text-sm">{r.display_name}</span>
                <span className="px-2 py-0.5 rounded bg-canvas border border-border font-mono">{r.scope}</span>
              </div>
              <div className="flex flex-wrap gap-1">
                {r.permissions?.map((p: string) => (
                  <span key={p} className="px-2 py-0.5 rounded bg-purple-500/15 text-purple-200 border border-purple-500/30 font-mono text-[11px]">{p}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
