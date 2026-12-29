'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { adminService } from '@/services/admin/admin.service';
import { AdminAlert, AdminStatusBadge } from '@/components/admin/ui/UiPrimitives';
import { AdminDataTable } from '@/components/admin/tables/AdminDataTable';

export default function AdminLocationsPage() {
  const [locations, setLocations] = useState<any[]>([]);
  const [form, setForm] = useState({ name: '', city: 'Indore', state: 'Madhya Pradesh', type: 'locality', is_active_launch: true });
  const [alert, setAlert] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await adminService.listLocations();
    setLocations(res.items ?? []);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-ink">Locations &amp; Indore Serviceability</h1>
        <p className="text-xs text-muted">Configure active launch neighborhoods and pan-India destination cities</p>
      </div>

      {alert && <AdminAlert message={alert} type="success" onClose={() => setAlert(null)} />}

      <form
        onSubmit={async (e) => {
          e.preventDefault();
          await adminService.createLocation(form);
          setForm({ name: '', city: 'Indore', state: 'Madhya Pradesh', type: 'locality', is_active_launch: true });
          setAlert('Location added!');
          await load();
        }}
        className="bg-surface border border-border rounded-xl p-4 grid grid-cols-1 md:grid-cols-5 gap-3 items-end"
      >
        <input required placeholder="Locality / City Name" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} className="px-3 py-2 rounded-lg border border-border bg-canvas text-xs" />
        <input required placeholder="City" value={form.city} onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))} className="px-3 py-2 rounded-lg border border-border bg-canvas text-xs" />
        <input required placeholder="State" value={form.state} onChange={(e) => setForm((f) => ({ ...f, state: e.target.value }))} className="px-3 py-2 rounded-lg border border-border bg-canvas text-xs" />
        <select value={form.type} onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))} className="px-3 py-2 rounded-lg border border-border bg-canvas text-xs">
          <option value="locality">Locality Corridor</option>
          <option value="city">City Hub</option>
        </select>
        <button type="submit" className="px-4 py-2 rounded-lg bg-accent text-white text-xs font-semibold">+ Add Location</button>
      </form>

      <AdminDataTable
        rows={locations}
        columns={[
          { key: 'name', header: 'Name' },
          { key: 'city', header: 'City' },
          { key: 'state', header: 'State' },
          { key: 'type', header: 'Type' },
          { key: 'is_active_launch', header: 'Launch Active', render: (r) => <AdminStatusBadge status={r.is_active_launch ? 'active' : 'inactive'} /> },
        ]}
      />
    </div>
  );
}
