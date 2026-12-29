'use client';

import React, { use, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckSquare, Plus } from 'lucide-react';
import { marketplaceService } from '@/services/marketplace.service';
import { formatDateIN, formatINR } from '@/lib/format';
import { KpiCard, StatusBadge, ToastBanner } from '@/components/ui/UiPrimitives';

const EVENT_TABS = [
  ['overview', 'Overview'],
  ['requirements', 'Requirements'],
  ['leads', 'Leads & Consent'],
  ['quotations', 'Quotes'],
  ['bookings', 'Bookings'],
  ['tasks', 'Tasks'],
  ['timeline', 'Timeline'],
  ['documents', 'Documents'],
  ['finance', 'Financials'],
] as const;

export default function EventWorkspacePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [detail, setDetail] = useState<any>(null);
  const [categories, setCategories] = useState<any[]>([]);
  const [tab, setTab] = useState<(typeof EVENT_TABS)[number][0]>('overview');
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ msg: string; type: 'info' | 'success' | 'error' } | null>(null);

  const [reqForm, setReqForm] = useState({ category_id: '', service_description: '', expected_budget_rupees: '75000', requirements: '' });
  const [taskTitle, setTaskTitle] = useState('');
  const [leadForm, setLeadForm] = useState({ title: '', requirements: '', category_id: '', budget_rupees: '150000' });

  const loadData = useCallback(async () => {
    try {
      const [evRes, catRes] = await Promise.all([marketplaceService.getEventDetail(id), marketplaceService.getCategories()]);
      setDetail(evRes);
      const cats = catRes.categories ?? [];
      setCategories(cats);
      if (cats[0]) {
        setReqForm((r) => ({ ...r, category_id: r.category_id || cats[0]._id }));
        setLeadForm((l) => ({ ...l, category_id: l.category_id || cats[0]._id }));
      }
    } catch {
      setDetail(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  if (loading) return <div className="max-w-7xl mx-auto px-4 py-12 text-sm text-muted">Loading event workspace...</div>;
  if (!detail?.event) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-3">
        <p className="font-serif text-2xl font-bold">Event Not Found</p>
        <Link href="/dashboard" className="text-sm text-brand font-semibold underline">Back to Dashboard</Link>
      </div>
    );
  }

  const { event, requirements, tasks, documents, bookings, leads, quotations, payments, budget_summary } = detail;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div>
        <Link href="/dashboard" className="text-xs font-semibold text-brand inline-flex items-center gap-1 hover:underline">
          <ArrowLeft className="w-3.5 h-3.5" />
          All Events
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mt-2">
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-ink">{event.event_name}</h1>
            <p className="text-sm text-muted">
              {event.event_type} · {formatDateIN(event.event_date)} · {event.venue} · {event.guest_count} guests
            </p>
          </div>
          <StatusBadge status={event.status} />
        </div>
      </div>

      {toast && <ToastBanner message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      <div className="flex gap-2 overflow-x-auto no-scrollbar border-b border-border pb-3 -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap">
        {EVENT_TABS.map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 ${
              tab === key ? 'bg-brand text-white' : 'bg-surface border border-border text-muted hover:text-ink'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard label="Planned Budget" value={formatINR(budget_summary.planned_budget_paise)} />
            <KpiCard label="Committed Contracts" value={formatINR(budget_summary.committed_paise)} />
            <KpiCard label="Verified Paid" value={formatINR(budget_summary.paid_paise)} />
            <KpiCard label="Remaining Balance" value={formatINR(budget_summary.balance_paise)} />
          </div>
          <div className="bg-surface border border-border rounded-2xl p-6 space-y-2">
            <h3 className="font-serif text-lg font-semibold">Event Brief</h3>
            <p className="text-sm text-muted">{event.description || 'No description added.'}</p>
          </div>
        </div>
      )}

      {tab === 'requirements' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await marketplaceService.addEventRequirement(id, {
                category_id: reqForm.category_id,
                service_description: reqForm.service_description,
                expected_budget_paise: Math.round(Number(reqForm.expected_budget_rupees) * 100),
                required_date: new Date(event.event_date).toISOString().slice(0, 10),
                requirements: reqForm.requirements,
              });
              setReqForm((r) => ({ ...r, service_description: '', requirements: '' }));
              setToast({ msg: 'Requirement added to event shortlist!', type: 'success' });
              await loadData();
            }}
            className="bg-surface border border-border rounded-2xl p-5 space-y-3 h-fit"
          >
            <h3 className="font-serif text-lg font-semibold">Add Service Requirement</h3>
            <select value={reqForm.category_id} onChange={(e) => setReqForm((r) => ({ ...r, category_id: e.target.value }))} className="w-full px-3 py-2 rounded-xl border border-border bg-canvas text-sm">
              {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
            <input required placeholder="Service Needed" value={reqForm.service_description} onChange={(e) => setReqForm((r) => ({ ...r, service_description: e.target.value }))} className="w-full px-3 py-2 rounded-xl border border-border bg-canvas text-sm" />
            <input type="number" required placeholder="Budget (INR)" value={reqForm.expected_budget_rupees} onChange={(e) => setReqForm((r) => ({ ...r, expected_budget_rupees: e.target.value }))} className="w-full px-3 py-2 rounded-xl border border-border bg-canvas text-sm" />
            <textarea rows={2} placeholder="Specific brief..." value={reqForm.requirements} onChange={(e) => setReqForm((r) => ({ ...r, requirements: e.target.value }))} className="w-full px-3 py-2 rounded-xl border border-border bg-canvas text-sm" />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-brand text-white text-sm font-semibold">Save Requirement</button>
          </form>

          <div className="lg:col-span-2 space-y-3">
            {requirements.map((req: any) => (
              <div key={req._id} className="bg-surface border border-border rounded-2xl p-4 flex flex-wrap justify-between items-start gap-2">
                <div>
                  <span className="text-xs font-semibold text-brand">{req.category_name}</span>
                  <h4 className="font-semibold text-sm">{req.service_description}</h4>
                  <p className="text-xs text-muted">{req.requirements}</p>
                </div>
                <span className="text-xs font-semibold">{formatINR(req.expected_budget_paise)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'leads' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await marketplaceService.createLead({
                event_id: id,
                title: leadForm.title,
                requirements: leadForm.requirements,
                target_categories: [leadForm.category_id],
                budget_paise: Math.round(Number(leadForm.budget_rupees) * 100),
                share_contact_after_consent: false,
                share_exact_venue: false,
              });
              setLeadForm((l) => ({ ...l, title: '', requirements: '' }));
              setToast({ msg: 'Privacy-protected quotation request broadcast to matching studios!', type: 'success' });
              await loadData();
            }}
            className="bg-surface border border-border rounded-2xl p-5 space-y-3 h-fit"
          >
            <h3 className="font-serif text-lg font-semibold">Request Competitive Quotes</h3>
            <p className="text-xs text-muted">Your mobile &amp; exact venue remain masked until you approve individual vendors.</p>
            <select value={leadForm.category_id} onChange={(e) => setLeadForm((l) => ({ ...l, category_id: e.target.value }))} className="w-full px-3 py-2 rounded-xl border border-border bg-canvas text-sm">
              {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
            <input required placeholder="Quote Request Title" value={leadForm.title} onChange={(e) => setLeadForm((l) => ({ ...l, title: e.target.value }))} className="w-full px-3 py-2 rounded-xl border border-border bg-canvas text-sm" />
            <textarea required rows={3} placeholder="Requirements & deliverables" value={leadForm.requirements} onChange={(e) => setLeadForm((l) => ({ ...l, requirements: e.target.value }))} className="w-full px-3 py-2 rounded-xl border border-border bg-canvas text-sm" />
            <input type="number" required placeholder="Budget (INR)" value={leadForm.budget_rupees} onChange={(e) => setLeadForm((l) => ({ ...l, budget_rupees: e.target.value }))} className="w-full px-3 py-2 rounded-xl border border-border bg-canvas text-sm" />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-brand text-white text-sm font-semibold">Broadcast Lead</button>
          </form>

          <div className="lg:col-span-2 space-y-3">
            {leads.map((l: any) => (
              <div key={l._id} className="bg-surface border border-border rounded-2xl p-4 space-y-1">
                <div className="flex justify-between">
                  <h4 className="font-semibold text-sm">{l.title}</h4>
                  <StatusBadge status={l.lead_status} />
                </div>
                <p className="text-xs text-muted">{l.requirements}</p>
                <p className="text-xs text-brand">Budget: {formatINR(l.budget_paise)}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'quotations' && (
        <div className="space-y-3">
          {quotations.map((q: any) => (
            <div key={q._id} className="bg-surface border border-border rounded-2xl p-5 flex justify-between items-center gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs text-brand font-semibold">{q.quotation_number}</span>
                  <StatusBadge status={q.quotation_status} />
                </div>
                <h4 className="font-semibold mt-1">{q.vendor_name} — {formatINR(q.total_paise)}</h4>
              </div>
              <div className="flex gap-2">
                {['submitted', 'revised'].includes(q.quotation_status) && (
                  <button
                    type="button"
                    onClick={async () => {
                      await marketplaceService.acceptQuotation(q._id);
                      await loadData();
                    }}
                    className="px-3 py-1.5 rounded-lg bg-brand text-white text-xs font-semibold"
                  >
                    Accept Quote
                  </button>
                )}
                {q.quotation_status === 'accepted' && !q.converted_booking_id && (
                  <button
                    type="button"
                    onClick={async () => {
                      await marketplaceService.convertQuotationToBooking(q._id);
                      setToast({ msg: 'Converted to contractual booking!', type: 'success' });
                      await loadData();
                    }}
                    className="px-3 py-1.5 rounded-lg bg-emerald-700 text-white text-xs font-semibold"
                  >
                    Convert to Booking
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'bookings' && (
        <div className="space-y-3">
          {bookings.map((b: any) => (
            <div key={b._id} className="bg-surface border border-border rounded-2xl p-5 flex justify-between items-center">
              <div>
                <span className="font-mono text-xs text-brand font-semibold">{b.booking_number}</span>
                <h4 className="font-semibold">{b.vendor_name} — {b.price_snapshot?.service_title}</h4>
                <p className="text-xs text-muted">Total {formatINR(b.payment_summary?.total_paise)} · Paid {formatINR(b.payment_summary?.paid_paise)}</p>
              </div>
              <StatusBadge status={b.booking_status} />
            </div>
          ))}
        </div>
      )}

      {tab === 'tasks' && (
        <div className="space-y-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!taskTitle.trim()) return;
              await marketplaceService.addEventTask(id, { title: taskTitle.trim(), status: 'pending' });
              setTaskTitle('');
              await loadData();
            }}
            className="flex gap-2"
          >
            <input
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              placeholder="Add planning checklist task..."
              className="flex-1 px-3.5 py-2.5 rounded-xl border border-border bg-surface text-sm"
            />
            <button type="submit" className="px-4 py-2.5 rounded-xl bg-brand text-white text-xs font-semibold inline-flex items-center gap-1">
              <Plus className="w-4 h-4" />
              Add Task
            </button>
          </form>

          <div className="space-y-2">
            {tasks.map((t: any) => (
              <div key={t._id} className="bg-surface border border-border rounded-xl p-4 flex justify-between items-center">
                <button
                  type="button"
                  onClick={async () => {
                    await marketplaceService.updateEventTask(id, t._id, { status: t.status === 'done' ? 'pending' : 'done' });
                    await loadData();
                  }}
                  className="flex items-center gap-2.5 text-sm font-medium"
                >
                  <CheckSquare className={`w-4 h-4 ${t.status === 'done' ? 'text-emerald-600' : 'text-muted'}`} />
                  <span className={t.status === 'done' ? 'line-through text-muted' : 'text-ink'}>{t.title}</span>
                </button>
                <StatusBadge status={t.status} />
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'timeline' && (
        <div className="bg-surface border border-border rounded-2xl p-6 space-y-3">
          <h3 className="font-serif text-lg font-semibold">Run-of-Show Timeline</h3>
          {(event.timeline_items?.length ? event.timeline_items : [{ id: '1', time: event.start_time, title: `${event.event_name} Kickoff` }]).map((item: any) => (
            <div key={item.id} className="flex gap-4 border-l-2 border-brand pl-4 py-1 text-sm">
              <span className="font-mono text-xs font-semibold text-brand w-16">{item.time}</span>
              <span>{item.title}</span>
            </div>
          ))}
        </div>
      )}

      {tab === 'documents' && (
        <div className="space-y-3">
          {documents.length === 0 ? (
            <p className="text-sm text-muted bg-surface border border-border rounded-2xl p-6">No uploaded event documents yet.</p>
          ) : (
            documents.map((doc: any) => (
              <div key={doc._id} className="bg-surface border border-border rounded-xl p-4 flex justify-between">
                <span className="font-semibold text-sm">{doc.title}</span>
                <span className="text-xs text-muted">{doc.document_type}</span>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'finance' && (
        <div className="space-y-3">
          {payments.map((p: any) => (
            <div key={p._id} className="bg-surface border border-border rounded-xl p-4 flex justify-between items-center">
              <div>
                <p className="font-mono text-xs font-semibold text-brand">{p.receipt_number || p.gateway_order_id}</p>
                <p className="text-xs text-muted capitalize">{p.payment_type} · {formatDateIN(p.created_at)}</p>
              </div>
              <div className="text-right">
                <p className="font-semibold text-sm">{formatINR(p.amount_paise)}</p>
                <StatusBadge status={p.payment_status} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
