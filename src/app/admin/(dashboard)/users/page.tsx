'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { adminUserService } from '@/services/admin/user.service';
import { formatDateTimeIN } from '@/lib/admin/format';
import { AdminAlert, AdminStatusBadge } from '@/components/admin/ui/UiPrimitives';
import { AdminDataTable } from '@/components/admin/tables/AdminDataTable';

export default function AdminUsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [q, setQ] = useState('');
  const [alert, setAlert] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await adminUserService.listUsers({ q: q || undefined });
    setUsers(res.items ?? []);
  }, [q]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink">Users &amp; Platform Accounts</h1>
          <p className="text-xs text-muted">Search customers, vendor owners, crew staff, and platform admins</p>
        </div>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search name, email, phone..."
          className="px-3 py-2 rounded-xl border border-border bg-surface text-xs w-64"
        />
      </div>

      {alert && <AdminAlert message={alert} type="info" onClose={() => setAlert(null)} />}

      <AdminDataTable
        rows={users}
        columns={[
          { key: 'full_name', header: 'Name', render: (u) => <div><p className="font-semibold">{u.full_name}</p><p className="text-[11px] text-muted">{u.email}</p></div> },
          { key: 'mobile', header: 'Mobile' },
          { key: 'platform_role', header: 'Platform Role' },
          { key: 'status', header: 'Status', render: (u) => <AdminStatusBadge status={u.status} /> },
          { key: 'created_at', header: 'Joined', render: (u) => formatDateTimeIN(u.created_at) },
          {
            key: 'actions',
            header: 'Controls',
            render: (u) => (
              <div className="flex gap-2">
                {u.status === 'active' ? (
                  <button
                    type="button"
                    onClick={async () => {
                      await adminUserService.updateStatus(u._id, 'suspended', 'Policy enforcement');
                      setAlert(`Suspended ${u.email}`);
                      await load();
                    }}
                    className="px-2.5 py-1 rounded-lg border border-rose-500/40 text-rose-300 hover:bg-rose-500/15 text-[11px] font-semibold"
                  >
                    Suspend
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={async () => {
                      await adminUserService.updateStatus(u._id, 'active', 'Reinstated');
                      setAlert(`Activated ${u.email}`);
                      await load();
                    }}
                    className="px-2.5 py-1 rounded-lg border border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/15 text-[11px] font-semibold"
                  >
                    Activate
                  </button>
                )}
              </div>
            ),
          },
        ]}
      />
    </div>
  );
}
