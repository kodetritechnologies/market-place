'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { adminService } from '@/services/admin/admin.service';
import { AdminAlert, AdminStatusBadge } from '@/components/admin/ui/UiPrimitives';

export default function AdminCategoriesPage() {
  const [items, setItems] = useState<any[]>([]);
  const [form, setForm] = useState({ name: '', description: '', parent_id: '', default_commission_bps: '800' });
  const [alert, setAlert] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await adminService.listCategories();
    setItems(res.items ?? []);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const parents = items.filter((c) => !c.parent_id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">Category &amp; Subcategory Management</h1>
        <p className="text-xs text-muted">Configure DB-driven taxonomy and category commission rates (basis points)</p>
      </div>

      {alert && <AdminAlert message={alert} type="success" onClose={() => setAlert(null)} />}

      <form
        onSubmit={async (e) => {
          e.preventDefault();
          await adminService.createCategory({
            name: form.name,
            description: form.description,
            parent_id: form.parent_id || null,
            default_commission_bps: Number(form.default_commission_bps || 800),
            icon: 'sparkles',
          });
          setForm({ name: '', description: '', parent_id: '', default_commission_bps: '800' });
          setAlert('Category created!');
          await load();
        }}
        className="bg-surface border border-border rounded-xl p-4 grid grid-cols-1 md:grid-cols-5 gap-3 items-end"
      >
        <input required placeholder="Category Name" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} className="px-3 py-2 rounded-lg border border-border bg-canvas text-xs" />
        <select value={form.parent_id} onChange={(e) => setForm((f) => ({ ...f, parent_id: e.target.value }))} className="px-3 py-2 rounded-lg border border-border bg-canvas text-xs">
          <option value="">Primary Vertical (Root)</option>
          {parents.map((p) => <option key={p._id} value={p._id}>Under: {p.name}</option>)}
        </select>
        <input type="number" placeholder="Fee BPS (800 = 8%)" value={form.default_commission_bps} onChange={(e) => setForm((f) => ({ ...f, default_commission_bps: e.target.value }))} className="px-3 py-2 rounded-lg border border-border bg-canvas text-xs" />
        <input placeholder="Description" value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} className="px-3 py-2 rounded-lg border border-border bg-canvas text-xs" />
        <button type="submit" className="px-4 py-2 rounded-lg bg-accent text-white text-xs font-semibold">+ Add Category</button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {parents.map((p) => {
          const subs = items.filter((s) => s.parent_id === p._id);
          return (
            <div key={p._id} className="bg-surface border border-border rounded-xl p-4 space-y-2">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-sm">{p.name} <span className="text-xs font-normal text-muted">({(p.default_commission_bps / 100).toFixed(1)}% fee)</span></h3>
                <AdminStatusBadge status={p.status} />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {subs.map((s) => (
                  <span key={s._id} className="px-2 py-1 rounded-md bg-canvas border border-border text-[11px] text-ink">
                    {s.name}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
