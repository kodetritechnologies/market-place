'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { adminService } from '@/services/admin/admin.service';
import { AdminAlert, AdminStatusBadge } from '@/components/admin/ui/UiPrimitives';

export default function AdminCmsPage() {
  const [cmsList, setCmsList] = useState<any[]>([]);
  const [cmsForm, setCmsForm] = useState({
    slug: '',
    title: '',
    category: 'guide',
    summary: '',
    body: '',
    status: 'published',
    is_editorial: true,
  });
  const [broadcast, setBroadcast] = useState({ title: '', message: '', target_role: 'all' as 'all' | 'customer' | 'vendor' });
  const [alert, setAlert] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await adminService.listCms();
    setCmsList(res ?? []);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-ink">Editorial CMS &amp; Platform Broadcasts</h1>
        <p className="text-xs text-muted">Publish planning guides separate from paid sponsored placements, and alert active users</p>
      </div>

      {alert && <AdminAlert message={alert} type="success" onClose={() => setAlert(null)} />}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await adminService.upsertCms(cmsForm);
            setCmsForm({ slug: '', title: '', category: 'guide', summary: '', body: '', status: 'published', is_editorial: true });
            setAlert('CMS article published cleanly!');
            await load();
          }}
          className="bg-surface border border-border rounded-xl p-5 space-y-3"
        >
          <h2 className="font-bold text-sm">Publish Editorial Guide / FAQ</h2>
          <div className="grid grid-cols-2 gap-3">
            <input required placeholder="slug-url" value={cmsForm.slug} onChange={(e) => setCmsForm((c) => ({ ...c, slug: e.target.value }))} className="px-3 py-2 rounded-lg border border-border bg-canvas text-xs" />
            <select value={cmsForm.category} onChange={(e) => setCmsForm((c) => ({ ...c, category: e.target.value }))} className="px-3 py-2 rounded-lg border border-border bg-canvas text-xs">
              <option value="guide">Planning Guide</option>
              <option value="editorial">Editorial Feature</option>
              <option value="faq">FAQ</option>
              <option value="policy">Policy</option>
            </select>
          </div>
          <input required placeholder="Headline" value={cmsForm.title} onChange={(e) => setCmsForm((c) => ({ ...c, title: e.target.value }))} className="w-full px-3 py-2 rounded-lg border border-border bg-canvas text-xs" />
          <input required placeholder="Short Summary" value={cmsForm.summary} onChange={(e) => setCmsForm((c) => ({ ...c, summary: e.target.value }))} className="w-full px-3 py-2 rounded-lg border border-border bg-canvas text-xs" />
          <textarea required rows={4} placeholder="Full Markdown / Editorial Copy" value={cmsForm.body} onChange={(e) => setCmsForm((c) => ({ ...c, body: e.target.value }))} className="w-full px-3 py-2 rounded-lg border border-border bg-canvas text-xs" />
          <button type="submit" className="px-4 py-2 rounded-lg bg-accent text-white text-xs font-semibold">Publish Content</button>
        </form>

        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const res = await adminService.broadcastNotification(broadcast);
            setBroadcast({ title: '', message: '', target_role: 'all' });
            setAlert(`Broadcast delivered to ${res.delivered_count} recipients!`);
          }}
          className="bg-surface border border-border rounded-xl p-5 space-y-3 h-fit"
        >
          <h2 className="font-bold text-sm">Send Notification Broadcast</h2>
          <select value={broadcast.target_role} onChange={(e) => setBroadcast((b) => ({ ...b, target_role: e.target.value as any }))} className="w-full px-3 py-2 rounded-lg border border-border bg-canvas text-xs">
            <option value="all">All Active Platform Accounts</option>
            <option value="customer">Customers Only</option>
            <option value="vendor">Vendor Owners Only</option>
          </select>
          <input required placeholder="Announcement Title" value={broadcast.title} onChange={(e) => setBroadcast((b) => ({ ...b, title: e.target.value }))} className="w-full px-3 py-2 rounded-lg border border-border bg-canvas text-xs" />
          <textarea required rows={4} placeholder="Notification Message" value={broadcast.message} onChange={(e) => setBroadcast((b) => ({ ...b, message: e.target.value }))} className="w-full px-3 py-2 rounded-lg border border-border bg-canvas text-xs" />
          <button type="submit" className="px-4 py-2 rounded-lg bg-amber-600 text-white text-xs font-semibold">Dispatch Alert</button>
        </form>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {cmsList.map((c) => (
          <div key={c._id} className="bg-surface border border-border rounded-xl p-4 space-y-1 text-xs">
            <div className="flex justify-between">
              <span className="font-bold text-sm">{c.title}</span>
              <AdminStatusBadge status={c.status} />
            </div>
            <p className="text-muted">/{c.slug} Â· {c.category}</p>
            <p>{c.summary}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
