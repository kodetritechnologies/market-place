'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { adminService } from '@/services/admin/admin.service';
import { formatDateTimeIN } from '@/lib/admin/format';
import { AdminAlert, AdminStatusBadge } from '@/components/admin/ui/UiPrimitives';

export default function VerificationQueuePage() {
  const [vendors, setVendors] = useState<any[]>([]);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [alert, setAlert] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  const load = useCallback(async () => {
    const res = await adminService.listVendors();
    setVendors(res.items ?? []);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function runAction(vendorId: string, fn: (id: string, note?: string) => Promise<any>, label: string) {
    try {
      await fn(vendorId, notes[vendorId] || `Updated via Admin Verification Queue (${label})`);
      setAlert({ msg: `Vendor ${label} recorded cleanly in audit log.`, type: 'success' });
      await load();
    } catch (err: any) {
      setAlert({ msg: err.message || 'Verification transition failed', type: 'error' });
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">Vendor KYC &amp; Verification Queue</h1>
        <p className="text-xs text-muted mt-0.5">All transitions write immutable snapshots to audit_logs &amp; vendor_verifications.audit_history</p>
      </div>

      {alert && <AdminAlert message={alert.msg} type={alert.type} onClose={() => setAlert(null)} />}

      <div className="space-y-4">
        {vendors.map((v) => (
          <div key={v._id} className="bg-surface border border-border rounded-xl p-5 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2.5">
                  <h2 className="font-bold text-base text-ink">{v.display_name}</h2>
                  <AdminStatusBadge status={v.verification_status} />
                </div>
                <p className="text-xs text-muted mt-0.5">
                  {v.vendor_type} Â· {v.primary_city_name} Â· GST: {v.verification?.gst_number || 'Unregistered'}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => void runAction(v._id, adminService.markUnderReview, 'Under Review')} className="px-3 py-1.5 rounded-lg border border-border text-xs font-semibold">Under Review</button>
                <button type="button" onClick={() => void runAction(v._id, adminService.approveVendor, 'Approved')} className="px-3 py-1.5 rounded-lg bg-emerald-700 text-white text-xs font-semibold">Approve</button>
                <button type="button" onClick={() => void runAction(v._id, adminService.requestChangesVendor, 'More Info Requested')} className="px-3 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-semibold">Request Changes</button>
                <button type="button" onClick={() => void runAction(v._id, adminService.rejectVendor, 'Rejected')} className="px-3 py-1.5 rounded-lg bg-rose-700 text-white text-xs font-semibold">Reject</button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
              <div className="bg-canvas rounded-lg p-3 space-y-1">
                <p className="font-semibold text-ink">Submitted KYC Docs &amp; Bank Proof</p>
                {v.verification?.submitted_documents?.map((d: any, i: number) => (
                  <p key={i} className="text-muted">&bull; {d.title} ({d.document_type}): <span className="font-mono">{d.file_reference}</span></p>
                )) || <p className="text-muted">No documents submitted yet.</p>}
                {v.verification?.bank_details && (
                  <p className="pt-1 text-ink">Bank: {v.verification.bank_details.bank_name} Â· IFSC {v.verification.bank_details.ifsc_code} Â· ****{v.verification.bank_details.account_number_last4}</p>
                )}
              </div>

              <div className="bg-canvas rounded-lg p-3 space-y-1">
                <p className="font-semibold text-ink">Verification Audit History</p>
                {v.verification?.audit_history?.slice(-3).map((h: any, idx: number) => (
                  <p key={idx} className="text-muted">
                    {h.previous_status} &rarr; <strong>{h.new_status}</strong> ({formatDateTimeIN(h.timestamp)}) {h.notes ? `â€” ${h.notes}` : ''}
                  </p>
                )) || <p className="text-muted">No prior reviews logged.</p>}
              </div>
            </div>

            <input
              placeholder="Reviewer decision note (optional)..."
              value={notes[v._id] ?? ''}
              onChange={(e) => setNotes((n) => ({ ...n, [v._id]: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg border border-border bg-canvas text-xs"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
