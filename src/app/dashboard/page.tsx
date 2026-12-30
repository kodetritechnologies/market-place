'use client';

import React, { Suspense, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Calendar, CheckCircle2, CreditCard, MessageSquare, Plus, Star } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { marketplaceService } from '@/services/marketplace.service';
import { userService } from '@/services/user.service';
import { formatDateIN, formatINR } from '@/lib/format';
import { KpiCard, StatusBadge, ToastBanner } from '@/components/ui/UiPrimitives';

function CustomerDashboardContent() {
  const { user, loading: authLoading } = useAuth();
  const sp = useSearchParams();
  const initialTab = (sp.get('tab') as any) || 'events';
  const [tab, setTab] = useState<'events' | 'bookings' | 'quotations' | 'messages' | 'notifications'>(initialTab);
  const [events, setEvents] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [quotations, setQuotations] = useState<any[]>([]);
  const [leads, setLeads] = useState<any[]>([]);
  const [conversations, setConversations] = useState<any[]>([]);
  const [selectedConv, setSelectedConv] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [msgInput, setMsgInput] = useState('');
  const [notifications, setNotifications] = useState<any[]>([]);
  const [toast, setToast] = useState<{ msg: string; type: 'info' | 'success' | 'error' } | null>(null);

  const [evForm, setEvForm] = useState({
    event_name: '',
    event_type: 'Wedding',
    event_date: '2027-04-12',
    venue: 'Brilliant Convention Centre, Vijay Nagar, Indore',
    city_name: 'Indore',
    guest_count: '250',
    budget_rupees: '800000',
  });

  const [reviewTarget, setReviewTarget] = useState<any>(null);
  const [reviewForm, setReviewForm] = useState({ rating: '5', comment: '' });

  const loadAll = useCallback(async () => {
    if (!user) return;
    try {
      const [evRes, bkRes, qtRes, ldRes, cvRes, ntRes] = await Promise.all([
        marketplaceService.listEvents(),
        marketplaceService.listBookings(),
        marketplaceService.listQuotations(),
        marketplaceService.listLeads('customer'),
        userService.listConversations(),
        userService.listNotifications(),
      ]);
      setEvents(evRes.items ?? []);
      setBookings(bkRes.items ?? []);
      setQuotations(qtRes.items ?? []);
      setLeads(ldRes.items ?? []);
      setConversations(cvRes.items ?? []);
      setNotifications(ntRes.items ?? []);
    } catch {
      // Ignore partial load error
    }
  }, [user]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  async function handleCreateEvent(e: React.FormEvent) {
    e.preventDefault();
    try {
      await marketplaceService.createEvent({
        event_name: evForm.event_name,
        event_type: evForm.event_type,
        event_date: evForm.event_date,
        venue: evForm.venue,
        city_name: evForm.city_name,
        guest_count: Number(evForm.guest_count || 100),
        budget_paise: Math.round(Number(evForm.budget_rupees || 100000) * 100),
        description: `${evForm.event_type} in ${evForm.city_name}`,
        visibility: 'private',
      });
      setEvForm((f) => ({ ...f, event_name: '' }));
      setToast({ msg: 'Event workspace created!', type: 'success' });
      await loadAll();
    } catch (err: any) {
      setToast({ msg: err.message || 'Could not create event', type: 'error' });
    }
  }

  async function handleSandboxPay(booking: any) {
    try {
      const init = await marketplaceService.initiatePayment({
        booking_id: booking._id,
        payment_type: booking.payment_summary.paid_paise === 0 ? 'advance' : 'balance',
        idempotency_key: `web-${booking._id}-${Date.now()}`,
      });
      const orderId = init.checkout?.gateway_order_id || init.gateway_order_id;
      await marketplaceService.sandboxConfirmPayment(orderId);
      setToast({ msg: `Payment verified & booking ${booking.booking_number} confirmed!`, type: 'success' });
      await loadAll();
    } catch (err: any) {
      setToast({ msg: err.message || 'Payment verification failed', type: 'error' });
    }
  }

  async function openConversation(c: any) {
    setSelectedConv(c);
    const res = await userService.getMessages(c._id);
    setMessages(res.messages ?? []);
  }

  if (authLoading) return <div className="max-w-7xl mx-auto px-4 py-12 text-sm text-muted">Loading workspace...</div>;
  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-serif text-3xl font-bold">Customer Event Workspace</h1>
        <p className="text-sm text-muted">Sign in to manage event checklists, vendor quotations, bookings, and receipts.</p>
        <Link href="/login" className="inline-block px-5 py-2.5 rounded-xl bg-brand text-white text-sm font-semibold">
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-border">
        <div className="space-y-1">
          <span className="eyebrow">Customer Workspace</span>
          <h1 className="font-serif text-2xl sm:text-4xl font-medium text-ink">Welcome back, {user.full_name}</h1>
          <p className="text-sm text-muted">Coordinate celebrations, review itemized quotes, and track milestones.</p>
        </div>
        <Link href="/vendors" className="btn-primary text-xs px-5 py-2.5 w-full sm:w-auto shrink-0">
          + Discover Indore Vendors
        </Link>
      </div>

      {toast && <ToastBanner message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <KpiCard label="Planned Events" value={events.length} tone="accent" />
        <KpiCard label="Active Bookings" value={bookings.length} tone="verified" />
        <KpiCard label="Quotes Received" value={quotations.length} tone="neutral" />
        <KpiCard label="Alerts & Messages" value={notifications.filter((n) => !n.read_at).length + conversations.length} tone="neutral" />
      </div>

      <div className="flex gap-2 overflow-x-auto no-scrollbar border-b border-border pb-3 -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap">
        {(
          [
            ['events', 'My Events'],
            ['bookings', 'Bookings & Payments'],
            ['quotations', 'Quotes & Leads'],
            ['messages', 'Conversations'],
            ['notifications', 'Notifications'],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setTab(k)}
            className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
              tab === k ? 'bg-ink text-canvas' : 'bg-surface border border-border text-muted hover:text-ink hover:border-ink/30'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'events' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form onSubmit={handleCreateEvent} className="bg-surface border border-border rounded-2xl p-5 space-y-3 h-fit">
            <h3 className="font-serif text-lg font-semibold flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-brand" />
              New Event Workspace
            </h3>
            <input required placeholder="Event Title" value={evForm.event_name} onChange={(e) => setEvForm((f) => ({ ...f, event_name: e.target.value }))} className="w-full px-3 py-2 rounded-xl border border-border bg-canvas text-sm" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input required placeholder="Type (Wedding/Offsite)" value={evForm.event_type} onChange={(e) => setEvForm((f) => ({ ...f, event_type: e.target.value }))} className="w-full px-3 py-2 rounded-xl border border-border bg-canvas text-sm" />
              <input type="date" required value={evForm.event_date} onChange={(e) => setEvForm((f) => ({ ...f, event_date: e.target.value }))} className="w-full px-3 py-2 rounded-xl border border-border bg-canvas text-sm" />
            </div>
            <input required placeholder="Venue in Indore" value={evForm.venue} onChange={(e) => setEvForm((f) => ({ ...f, venue: e.target.value }))} className="w-full px-3 py-2 rounded-xl border border-border bg-canvas text-sm" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input type="number" required placeholder="Guests" value={evForm.guest_count} onChange={(e) => setEvForm((f) => ({ ...f, guest_count: e.target.value }))} className="w-full px-3 py-2 rounded-xl border border-border bg-canvas text-sm" />
              <input type="number" required placeholder="Budget (INR)" value={evForm.budget_rupees} onChange={(e) => setEvForm((f) => ({ ...f, budget_rupees: e.target.value }))} className="w-full px-3 py-2 rounded-xl border border-border bg-canvas text-sm" />
            </div>
            <button type="submit" className="w-full py-2.5 rounded-xl bg-brand text-white text-sm font-semibold">Create Event</button>
          </form>

          <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
            {events.map((ev) => (
              <Link
                key={ev._id}
                href={`/dashboard/events/${ev._id}`}
                className="bg-surface border border-border hover:border-brand/50 rounded-2xl p-5 space-y-2 transition-all"
              >
                <div className="flex justify-between items-start gap-2">
                  <h4 className="font-serif text-lg font-bold text-ink">{ev.event_name}</h4>
                  <StatusBadge status={ev.status} />
                </div>
                <p className="text-xs text-muted flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-marigold" />
                  {formatDateIN(ev.event_date)} · {ev.guest_count} guests
                </p>
                <p className="text-xs text-muted">{ev.venue}</p>
                <div className="pt-2 border-t border-border/60 flex justify-between items-center text-xs">
                  <span className="font-semibold text-ink">Budget: {formatINR(ev.budget_paise)}</span>
                  <span className="text-brand font-semibold">Open 9-Tab Planner &rarr;</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {tab === 'bookings' && (
        <div className="space-y-4">
          {reviewTarget && (
            <div className="bg-sand border border-ink/20 rounded-2xl p-5 space-y-3">
              <div className="flex justify-between">
                <h4 className="font-semibold text-brand">Submit Verified Review for {reviewTarget.booking_number}</h4>
                <button type="button" onClick={() => setReviewTarget(null)} className="text-xs underline">Cancel</button>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <select value={reviewForm.rating} onChange={(e) => setReviewForm((r) => ({ ...r, rating: e.target.value }))} className="w-full sm:w-auto px-3 py-2 rounded-xl border border-border bg-white text-sm">
                  {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} Stars</option>)}
                </select>
                <input
                  value={reviewForm.comment}
                  onChange={(e) => setReviewForm((r) => ({ ...r, comment: e.target.value }))}
                  placeholder="Share honest execution feedback..."
                  className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-border bg-white text-sm"
                />
                <button
                  type="button"
                  onClick={async () => {
                    const num = Number(reviewForm.rating);
                    await marketplaceService.createReview({
                      booking_id: reviewTarget._id,
                      rating: num,
                      category_ratings: { service_quality: num, professionalism: num, communication: num, timeliness: num },
                      comment: reviewForm.comment,
                    });
                    setReviewTarget(null);
                    setReviewForm({ rating: '5', comment: '' });
                    setToast({ msg: 'Review published to verified vendor profile!', type: 'success' });
                  }}
                  className="px-4 py-2 rounded-xl bg-brand text-white text-xs font-semibold"
                >
                  Publish
                </button>
              </div>
            </div>
          )}

          {bookings.map((b) => (
            <div key={b._id} className="bg-surface border border-border rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-brand">{b.booking_number}</span>
                  <StatusBadge status={b.booking_status} />
                </div>
                <h4 className="font-serif text-lg font-semibold text-ink">{b.vendor_name} — {b.price_snapshot?.package_name}</h4>
                <p className="text-xs text-muted">{formatDateIN(b.event_date)} · {b.venue}</p>
                <p className="text-xs font-medium text-ink">
                  Total: {formatINR(b.payment_summary?.total_paise)} · Paid: {formatINR(b.payment_summary?.paid_paise)} · Balance: {formatINR(b.payment_summary?.balance_paise)}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {['requested', 'awaiting_vendor', 'accepted', 'awaiting_payment', 'confirmed'].includes(b.booking_status) &&
                  b.payment_summary?.balance_paise > 0 && (
                    <button
                      type="button"
                      onClick={() => void handleSandboxPay(b)}
                      className="px-4 py-2 rounded-xl bg-marigold text-white text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <CreditCard className="w-3.5 h-3.5" />
                      {b.payment_summary.paid_paise === 0 ? 'Pay Advance (Sandbox)' : 'Pay Balance'}
                    </button>
                  )}

                {b.booking_status === 'completed' && (
                  <button
                    type="button"
                    onClick={() => setReviewTarget(b)}
                    className="px-4 py-2 rounded-xl bg-brand text-white text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <Star className="w-3.5 h-3.5" />
                    Rate &amp; Review
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'quotations' && (
        <div className="space-y-6">
          <div className="space-y-3">
            <h3 className="font-serif text-xl font-semibold">Quotes Comparison ({quotations.length})</h3>
            {quotations.map((q) => (
              <div key={q._id} className="bg-surface border border-border rounded-2xl p-5 flex flex-col md:flex-row justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-brand">{q.quotation_number}</span>
                    <StatusBadge status={q.quotation_status} />
                  </div>
                  <h4 className="font-semibold text-ink">{q.vendor_name} · Total {formatINR(q.total_paise)}</h4>
                  <p className="text-xs text-muted">
                    Subtotal: {formatINR(q.subtotal_paise)} · Tax: {formatINR(q.tax_paise)} · Advance Required: {formatINR(q.advance_required_paise)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {['submitted', 'revised', 'shortlisted'].includes(q.quotation_status) && (
                    <>
                      <button
                        type="button"
                        onClick={async () => {
                          await marketplaceService.grantLeadConsent(q.lead_id, q.vendor_id);
                          setToast({ msg: 'Contact & venue consent shared with this vendor', type: 'info' });
                        }}
                        className="px-3 py-1.5 rounded-lg border border-border text-xs font-medium"
                      >
                        Share Contact
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await marketplaceService.acceptQuotation(q._id);
                          setToast({ msg: 'Quotation accepted!', type: 'success' });
                          await loadAll();
                        }}
                        className="px-3 py-1.5 rounded-lg bg-brand text-white text-xs font-semibold"
                      >
                        Accept
                      </button>
                    </>
                  )}
                  {q.quotation_status === 'accepted' && !q.converted_booking_id && (
                    <button
                      type="button"
                      onClick={async () => {
                        await marketplaceService.convertQuotationToBooking(q._id);
                        setToast({ msg: 'Quotation converted into contractual booking!', type: 'success' });
                        await loadAll();
                      }}
                      className="px-4 py-2 rounded-xl bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Convert to Booking
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-3">
            <h3 className="font-serif text-xl font-semibold">Active Event Leads ({leads.length})</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {leads.map((l) => (
                <div key={l._id} className="bg-surface border border-border rounded-2xl p-4 space-y-1">
                  <div className="flex justify-between">
                    <h4 className="font-semibold text-sm">{l.title}</h4>
                    <StatusBadge status={l.lead_status} />
                  </div>
                  <p className="text-xs text-muted">{l.requirements}</p>
                  <p className="text-xs text-brand">Budget: {formatINR(l.budget_paise)} · Consented vendors: {l.visibility_settings?.consented_vendor_ids?.length || 0}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'messages' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-surface border border-border rounded-2xl p-4 space-y-2">
            <h3 className="font-serif font-semibold text-base">Threads</h3>
            {conversations.map((c) => (
              <button
                key={c._id}
                type="button"
                onClick={() => void openConversation(c)}
                className={`w-full text-left p-3 rounded-xl border text-xs ${
                  selectedConv?._id === c._id ? 'border-ink bg-sand' : 'border-border bg-canvas'
                }`}
              >
                <p className="font-semibold flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-brand" />
                  {c.participants?.map((p: any) => p.full_name).join(', ')}
                </p>
                <p className="text-muted line-clamp-1 mt-1">{c.last_message_preview || 'No messages yet'}</p>
              </button>
            ))}
          </div>

          <div className="md:col-span-2 bg-surface border border-border rounded-2xl p-5 flex flex-col justify-between min-h-[320px]">
            {!selectedConv ? (
              <p className="text-sm text-muted m-auto">Select a conversation thread on the left.</p>
            ) : (
              <>
                <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                  {messages.map((m) => (
                    <div
                      key={m._id}
                      className={`p-3 rounded-xl text-sm max-w-[85%] ${
                        m.sender_id === user.id ? 'bg-brand text-white ml-auto' : 'bg-canvas text-ink'
                      }`}
                    >
                      {m.content}
                    </div>
                  ))}
                </div>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!msgInput.trim()) return;
                    await userService.sendMessage(selectedConv._id, msgInput.trim());
                    setMsgInput('');
                    await openConversation(selectedConv);
                  }}
                  className="pt-4 mt-4 border-t border-border flex gap-2"
                >
                  <input
                    value={msgInput}
                    onChange={(e) => setMsgInput(e.target.value)}
                    placeholder="Write message..."
                    className="flex-1 min-w-0 px-3.5 py-2 rounded-xl border border-border bg-canvas text-sm"
                  />
                  <button type="submit" className="px-4 py-2 rounded-xl bg-brand text-white text-xs font-semibold shrink-0">
                    Send
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}

      {tab === 'notifications' && (
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <h3 className="font-serif text-xl font-semibold">Notifications</h3>
            <button
              type="button"
              onClick={async () => {
                await userService.markAllNotificationsRead();
                await loadAll();
              }}
              className="text-xs font-semibold text-brand underline"
            >
              Mark all read
            </button>
          </div>
          {notifications.map((n) => (
            <div key={n._id} className={`border rounded-xl p-4 ${n.read_at ? 'bg-surface border-border' : 'bg-marigold-soft border-marigold/30'}`}>
              <p className="font-semibold text-sm text-ink">{n.title}</p>
              <p className="text-xs text-muted mt-0.5">{n.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="max-w-7xl mx-auto px-4 py-12 text-sm text-muted">Loading dashboard...</div>}>
      <CustomerDashboardContent />
    </Suspense>
  );
}
