'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { adminService } from '@/services/admin/admin.service';
import { AdminAlert, AdminStatusBadge } from '@/components/admin/ui/UiPrimitives';

export default function AdminModerationPage() {
  const [reviews, setReviews] = useState<any[]>([]);
  const [disputes, setDisputes] = useState<any[]>([]);
  const [tickets, setTickets] = useState<any[]>([]);
  const [alert, setAlert] = useState<string | null>(null);

  const load = useCallback(async () => {
    const [rev, dsp, tkt] = await Promise.all([
      adminService.listReviews(),
      adminService.listDisputes(),
      adminService.listTickets(),
    ]);
    setReviews(rev.items ?? []);
    setDisputes(dsp.items ?? []);
    setTickets(tkt.items ?? []);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-ink">Reviews Moderation, Disputes &amp; Support</h1>
        <p className="text-xs text-muted">Keep marketplace trust intact and resolve escalated incidents</p>
      </div>

      {alert && <AdminAlert message={alert} type="info" onClose={() => setAlert(null)} />}

      <section className="space-y-3">
        <h2 className="font-bold text-base text-ink">Reviews Moderation ({reviews.length})</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {reviews.map((r) => (
            <div key={r._id} className="bg-surface border border-border rounded-xl p-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="font-bold">Rating: {r.rating} / 5</span>
                <AdminStatusBadge status={r.moderation_status} />
              </div>
              <p className="text-ink">{r.comment}</p>
              <div className="flex gap-2 pt-1">
                <button type="button" onClick={async () => { await adminService.moderateReview(r._id, 'approved'); setAlert('Review approved'); await load(); }} className="px-2.5 py-1 rounded-lg bg-emerald-700 text-white font-semibold">Approve</button>
                <button type="button" onClick={async () => { await adminService.moderateReview(r._id, 'rejected', 'Policy violation'); setAlert('Review rejected & score updated'); await load(); }} className="px-2.5 py-1 rounded-lg bg-rose-700 text-white font-semibold">Reject</button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-bold text-base text-ink">Disputes ({disputes.length})</h2>
        <div className="space-y-2">
          {disputes.map((d) => (
            <div key={d._id} className="bg-surface border border-border rounded-xl p-4 flex justify-between items-center text-xs">
              <div>
                <p className="font-semibold">{d.category} â€” {d.reason}</p>
                {d.resolution && <p className="text-muted">Resolution: {d.resolution}</p>}
              </div>
              <div className="flex items-center gap-2">
                <AdminStatusBadge status={d.status} />
                {d.status !== 'resolved' && (
                  <button
                    type="button"
                    onClick={async () => {
                      await adminService.updateDispute(d._id, 'resolved', 'Resolved by Platform Ops');
                      setAlert('Dispute marked resolved');
                      await load();
                    }}
                    className="px-3 py-1 rounded-lg bg-accent text-white font-semibold"
                  >
                    Resolve
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-bold text-base text-ink">Support Tickets ({tickets.length})</h2>
        <div className="space-y-2">
          {tickets.map((t) => (
            <div key={t._id} className="bg-surface border border-border rounded-xl p-4 flex justify-between items-center text-xs">
              <div>
                <p className="font-mono font-semibold text-accent">{t.ticket_number} Â· {t.subject}</p>
                <p className="text-muted">{t.name} ({t.email}) â€” {t.description}</p>
              </div>
              <div className="flex items-center gap-2">
                <AdminStatusBadge status={t.status} />
                {t.status !== 'resolved' && (
                  <button
                    type="button"
                    onClick={async () => {
                      await adminService.updateTicket(t._id, 'resolved', 'Responded via Support Desk');
                      setAlert(`Ticket ${t.ticket_number} resolved`);
                      await load();
                    }}
                    className="px-3 py-1 rounded-lg bg-emerald-700 text-white font-semibold"
                  >
                    Close Ticket
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
