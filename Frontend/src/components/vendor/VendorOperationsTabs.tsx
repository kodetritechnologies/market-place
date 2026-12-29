'use client';

import React, { useState } from 'react';
import { marketplaceService } from '@/services/marketplace.service';
import { formatDateIN, formatINR } from '@/lib/format';
import { StatusBadge } from '@/components/ui/UiPrimitives';

export function VendorOperationsTabs({
  tab,
  leads,
  customers,
  resources,
  staffData,
  calendar,
  earnings,
  plans,
  onRefresh,
  onToast,
}: {
  tab: 'leads' | 'crm' | 'resources' | 'calendar' | 'earnings' | 'plans';
  leads: any[];
  customers: any[];
  resources: any[];
  staffData: any;
  calendar: any;
  earnings: any;
  plans: any[];
  onRefresh: () => Promise<void>;
  onToast: (msg: string, type?: 'info' | 'success' | 'error') => void;
}) {
  const [quoteLeadId, setQuoteLeadId] = useState('');
  const [quoteForm, setQuoteForm] = useState({
    label: 'Complete Event Execution Package',
    unit_price_rupees: '85000',
    advance_rupees: '25000',
    terms: 'GST 18% included. Same-day installation & teardown.',
  });

  const [crmForm, setCrmForm] = useState({ name: '', email: '', phone: '', city: 'Indore', notes: '' });
  const [resForm, setResForm] = useState({ resource_name: '', resource_type: 'team', capacity: '1' });
  const [blockDate, setBlockDate] = useState('');

  async function handleSubmitQuote(e: React.FormEvent) {
    e.preventDefault();
    try {
      await marketplaceService.submitQuotation({
        lead_id: quoteLeadId,
        line_items: [{ label: quoteForm.label, quantity: 1, unit_price_paise: Math.round(Number(quoteForm.unit_price_rupees) * 100) }],
        inclusions: ['Standard setup & crew'],
        tax_rate_bps: 1800,
        discount_paise: 0,
        advance_required_paise: Math.round(Number(quoteForm.advance_rupees) * 100),
        validity_date: new Date(Date.now() + 14 * 86400 * 1000).toISOString().slice(0, 10),
        terms: quoteForm.terms,
      });
      setQuoteLeadId('');
      onToast('Itemized quotation sent to customer!', 'success');
      await onRefresh();
    } catch (err: any) {
      onToast(err.message || 'Quotation submission failed', 'error');
    }
  }

  async function handleCreateCustomer(e: React.FormEvent) {
    e.preventDefault();
    try {
      await marketplaceService.createVendorCustomer({ ...crmForm, tags: ['Indore'] });
      setCrmForm({ name: '', email: '', phone: '', city: 'Indore', notes: '' });
      onToast('Customer added to CRM!', 'success');
      await onRefresh();
    } catch (err: any) {
      onToast(err.message || 'CRM save failed', 'error');
    }
  }

  async function handleCreateResource(e: React.FormEvent) {
    e.preventDefault();
    try {
      await marketplaceService.createVendorResource({
        resource_name: resForm.resource_name,
        resource_type: resForm.resource_type,
        capacity: Number(resForm.capacity || 1),
      });
      setResForm({ resource_name: '', resource_type: 'team', capacity: '1' });
      onToast('Team/equipment resource registered!', 'success');
      await onRefresh();
    } catch (err: any) {
      onToast(err.message || 'Resource creation failed', 'error');
    }
  }

  async function handleBlockDate(e: React.FormEvent) {
    e.preventDefault();
    if (!blockDate) return;
    try {
      await marketplaceService.blockCalendarDate({ slot_date: blockDate, status: 'personal_blocked', notes: 'Blocked via Studio Calendar' });
      setBlockDate('');
      onToast(`Blocked ${blockDate} on availability calendar`, 'success');
      await onRefresh();
    } catch (err: any) {
      onToast(err.message || 'Could not block date', 'error');
    }
  }

  if (tab === 'leads') {
    return (
      <div className="space-y-4">
        <h3 className="font-serif text-xl font-semibold">Marketplace Lead Requests ({leads.length})</h3>
        {quoteLeadId && (
          <form onSubmit={handleSubmitQuote} className="bg-indigo-50/70 border border-brand/30 rounded-2xl p-5 space-y-3">
            <div className="flex justify-between">
              <h4 className="font-semibold text-brand">Send Itemized Quotation</h4>
              <button type="button" onClick={() => setQuoteLeadId('')} className="text-xs underline">Cancel</button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                required
                value={quoteForm.label}
                onChange={(e) => setQuoteForm((q) => ({ ...q, label: e.target.value }))}
                placeholder="Line Item Description"
                className="px-3 py-2 rounded-xl border border-border bg-white text-sm"
              />
              <input
                type="number"
                required
                value={quoteForm.unit_price_rupees}
                onChange={(e) => setQuoteForm((q) => ({ ...q, unit_price_rupees: e.target.value }))}
                placeholder="Quote INR (pre-GST)"
                className="px-3 py-2 rounded-xl border border-border bg-white text-sm"
              />
              <input
                type="number"
                required
                value={quoteForm.advance_rupees}
                onChange={(e) => setQuoteForm((q) => ({ ...q, advance_rupees: e.target.value }))}
                placeholder="Advance INR"
                className="px-3 py-2 rounded-xl border border-border bg-white text-sm"
              />
            </div>
            <input
              required
              value={quoteForm.terms}
              onChange={(e) => setQuoteForm((q) => ({ ...q, terms: e.target.value }))}
              placeholder="Contract & Cancellation Terms"
              className="w-full px-3 py-2 rounded-xl border border-border bg-white text-sm"
            />
            <button type="submit" className="px-4 py-2 rounded-xl bg-brand text-white text-sm font-semibold">
              Submit Quotation
            </button>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {leads.map((l) => (
            <div key={l._id} className="bg-surface border border-border rounded-2xl p-5 space-y-2">
              <div className="flex justify-between items-start gap-2">
                <div>
                  <h4 className="font-semibold text-ink">{l.title}</h4>
                  <p className="text-xs text-muted">{l.event_type} · {formatDateIN(l.event_date)} · {l.guest_count} guests</p>
                </div>
                <StatusBadge status={l.lead_status} />
              </div>
              <p className="text-sm text-muted">{l.requirements}</p>
              <div className="text-xs bg-canvas rounded-xl p-3 space-y-1">
                <p><strong>Budget:</strong> {formatINR(l.budget_paise)}</p>
                <p><strong>Location:</strong> {l.exact_venue}</p>
                <p><strong>Contact:</strong> {l.customer_contact?.mobile ? `${l.customer_contact.name} (${l.customer_contact.mobile})` : l.customer_contact?.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setQuoteLeadId(l._id)}
                className="mt-2 px-4 py-1.5 rounded-lg bg-brand text-white text-xs font-semibold"
              >
                Send Quote
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (tab === 'crm') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form onSubmit={handleCreateCustomer} className="bg-surface border border-border rounded-2xl p-5 space-y-3 h-fit">
          <h3 className="font-serif text-lg font-semibold">Add Client to CRM</h3>
          <input required placeholder="Client Name" value={crmForm.name} onChange={(e) => setCrmForm((c) => ({ ...c, name: e.target.value }))} className="w-full px-3 py-2 rounded-xl border border-border bg-canvas text-sm" />
          <input placeholder="Email" value={crmForm.email} onChange={(e) => setCrmForm((c) => ({ ...c, email: e.target.value }))} className="w-full px-3 py-2 rounded-xl border border-border bg-canvas text-sm" />
          <input placeholder="Phone" value={crmForm.phone} onChange={(e) => setCrmForm((c) => ({ ...c, phone: e.target.value }))} className="w-full px-3 py-2 rounded-xl border border-border bg-canvas text-sm" />
          <textarea placeholder="Follow-up notes" rows={3} value={crmForm.notes} onChange={(e) => setCrmForm((c) => ({ ...c, notes: e.target.value }))} className="w-full px-3 py-2 rounded-xl border border-border bg-canvas text-sm" />
          <button type="submit" className="w-full px-4 py-2 rounded-xl bg-brand text-white text-sm font-semibold">Save Client</button>
        </form>
        <div className="lg:col-span-2 space-y-3">
          {customers.map((c) => (
            <div key={c._id} className="bg-surface border border-border rounded-2xl p-4 flex justify-between items-start">
              <div>
                <h4 className="font-semibold text-sm">{c.name}</h4>
                <p className="text-xs text-muted">{c.contact_details?.phone || '-'} · {c.contact_details?.email || '-'} · {c.contact_details?.city || 'Indore'}</p>
                {c.notes && <p className="text-xs text-ink mt-1">{c.notes}</p>}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (tab === 'resources') {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form onSubmit={handleCreateResource} className="bg-surface border border-border rounded-2xl p-5 space-y-3">
            <h3 className="font-serif text-lg font-semibold">Register Team / Equipment Resource</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input required placeholder="Resource Name" value={resForm.resource_name} onChange={(e) => setResForm((r) => ({ ...r, resource_name: e.target.value }))} className="px-3 py-2 rounded-xl border border-border bg-canvas text-sm" />
              <select value={resForm.resource_type} onChange={(e) => setResForm((r) => ({ ...r, resource_type: e.target.value }))} className="px-3 py-2 rounded-xl border border-border bg-canvas text-sm">
                <option value="team">Crew Team</option>
                <option value="equipment">Equipment Kit</option>
                <option value="venue_hall">Venue Hall</option>
                <option value="vehicle">Transport Fleet</option>
              </select>
            </div>
            <button type="submit" className="px-4 py-2 rounded-xl bg-brand text-white text-sm font-semibold">Add Resource</button>
          </form>

          <div className="bg-surface border border-border rounded-2xl p-5">
            <h3 className="font-serif text-lg font-semibold">Staff Assignments &amp; Booking Tasks</h3>
            <div className="mt-3 space-y-2">
              {staffData?.assignments?.map((a: any) => (
                <div key={a._id} className="text-xs bg-canvas rounded-xl px-3 py-2 flex justify-between">
                  <span><strong>{a.staff_name}</strong> — {a.assignment_role}</span>
                  <StatusBadge status={a.status} />
                </div>
              ))}
              {staffData?.tasks?.map((t: any) => (
                <div key={t._id} className="text-xs border border-border rounded-xl px-3 py-2 flex justify-between items-center">
                  <span>{t.title}</span>
                  <StatusBadge status={t.status} />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {resources.map((r) => (
            <div key={r._id} className="bg-surface border border-border rounded-2xl p-4">
              <p className="font-semibold text-sm">{r.resource_name}</p>
              <p className="text-xs text-muted capitalize">{r.resource_type} · Capacity {r.capacity}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (tab === 'calendar') {
    return (
      <div className="space-y-5">
        <form onSubmit={handleBlockDate} className="bg-surface border border-border rounded-2xl p-5 flex flex-wrap items-end gap-3">
          <div>
            <label className="block text-xs font-medium text-muted mb-1">Block Date</label>
            <input type="date" required value={blockDate} onChange={(e) => setBlockDate(e.target.value)} className="px-3 py-2 rounded-xl border border-border bg-canvas text-sm" />
          </div>
          <button type="submit" className="px-4 py-2 rounded-xl bg-brand text-white text-sm font-semibold">Block Date</button>
        </form>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {calendar?.slots?.map((s: any) => (
            <div key={s._id} className="bg-surface border border-border rounded-xl p-4 flex justify-between items-center">
              <div>
                <p className="font-semibold text-sm">{s.slot_date}</p>
                <p className="text-xs text-muted">{s.notes || 'Booking / Availability Lock'}</p>
              </div>
              <StatusBadge status={s.status} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (tab === 'earnings') {
    if (!earnings) {
      return (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 text-sm text-amber-900">
          Your active organization role does not include financial ledger visibility (`vendor:finance:read`).
        </div>
      );
    }
    return (
      <div className="space-y-5">
        <h3 className="font-serif text-xl font-semibold">Commission &amp; Payout Ledger</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {earnings.commissions?.map((c: any) => (
            <div key={c._id} className="bg-surface border border-border rounded-2xl p-4 space-y-1">
              <div className="flex justify-between">
                <span className="font-semibold text-sm">Booking Gross: {formatINR(c.gross_amount_paise)}</span>
                <StatusBadge status={c.status} />
              </div>
              <p className="text-xs text-muted">Commission: {formatINR(c.commission_amount_paise)} · Net Payable: <strong className="text-ink">{formatINR(c.net_payable_paise)}</strong></p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
      {plans.map((p) => (
        <div key={p._id} className="bg-surface border border-border rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <h4 className="font-serif text-xl font-bold text-ink">{p.name}</h4>
            <p className="text-2xl font-semibold text-brand mt-2">
              {formatINR(p.price_paise)} <span className="text-xs font-normal text-muted">/ {p.billing_period}</span>
            </p>
            <p className="text-xs text-muted mt-2">{p.description}</p>
            <ul className="mt-4 space-y-1.5 text-xs text-ink">
              {p.features?.map((f: string) => (
                <li key={f}>&bull; {f}</li>
              ))}
            </ul>
          </div>
          <button
            type="button"
            onClick={async () => {
              try {
                await marketplaceService.activateSubscription(p.code);
                onToast(`Activated ${p.name} plan!`, 'success');
                await onRefresh();
              } catch (err: any) {
                onToast(err.message || 'Activation failed', 'error');
              }
            }}
            className="mt-5 w-full px-4 py-2 rounded-xl bg-brand text-white text-sm font-semibold hover:bg-brand-light"
          >
            Select {p.name}
          </button>
        </div>
      ))}
    </div>
  );
}
