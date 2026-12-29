'use client';

import React, { useState } from 'react';
import { userService } from '@/services/user.service';
import { ToastBanner } from '@/components/ui/UiPrimitives';

export function QuickSupportForm() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: '',
    category: 'booking_help',
    description: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setStatus(null);
    try {
      const res: any = await userService.createSupportTicket(form);
      setStatus({
        msg: `Ticket ${res.ticket_number} created cleanly. Our Indore support team will respond shortly.`,
        type: 'success',
      });
      setForm({ name: '', email: '', subject: '', category: 'booking_help', description: '' });
    } catch (err: any) {
      setStatus({ msg: err.message || 'Could not submit ticket', type: 'error' });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-surface border border-border rounded-2xl p-6 space-y-4">
      <h3 className="font-serif text-xl font-semibold text-ink">Raise a Support Ticket</h3>
      {status && <ToastBanner message={status.msg} type={status.type} onClose={() => setStatus(null)} />}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-muted mb-1">Full Name</label>
          <input
            required
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-canvas text-sm"
            placeholder="Aarav Sharma"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-muted mb-1">Email</label>
          <input
            required
            type="email"
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-canvas text-sm"
            placeholder="you@example.in"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-muted mb-1">Category</label>
          <select
            value={form.category}
            onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
            className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-canvas text-sm"
          >
            <option value="booking_help">Booking &amp; Slot Help</option>
            <option value="payment_refund">Payment &amp; Refund</option>
            <option value="vendor_verification">Vendor KYC &amp; Onboarding</option>
            <option value="dispute_escalation">Dispute Escalation</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-muted mb-1">Subject</label>
          <input
            required
            value={form.subject}
            onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
            className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-canvas text-sm"
            placeholder="Need clarity on advance schedule"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-muted mb-1">Description</label>
        <textarea
          required
          rows={4}
          value={form.description}
          onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-canvas text-sm"
          placeholder="Describe your event date, booking reference, or issue..."
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="px-5 py-2.5 rounded-xl bg-brand text-white text-sm font-semibold hover:bg-brand-light disabled:opacity-60"
      >
        {submitting ? 'Submitting...' : 'Submit Ticket'}
      </button>
    </form>
  );
}
