'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { BadgeCheck, ShieldAlert } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { marketplaceService } from '@/services/marketplace.service';
import { formatDateIN, formatINR } from '@/lib/format';
import { KpiCard, StatusBadge, ToastBanner } from '@/components/ui/UiPrimitives';
import { VendorServicesAndPortfolio } from '@/components/vendor/VendorServicesAndPortfolio';
import { VendorOperationsTabs } from '@/components/vendor/VendorOperationsTabs';

const STUDIO_TABS = [
  ['overview', 'Overview & Onboarding'],
  ['bookings', 'Bookings Inbox'],
  ['services', 'Services & Portfolio'],
  ['leads', 'Marketplace Leads'],
  ['crm', 'Client CRM'],
  ['resources', 'Crew & Tasks'],
  ['calendar', 'Calendar Lock'],
  ['earnings', 'Earnings'],
  ['plans', 'SaaS Plans'],
] as const;

export default function VendorStudioPage() {
  const { user, loading: authLoading } = useAuth();
  const [tab, setTab] = useState<(typeof STUDIO_TABS)[number][0]>('overview');
  const [detail, setDetail] = useState<any>(null);
  const [dashboard, setDashboard] = useState<any>(null);
  const [categories, setCategories] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [leads, setLeads] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [resources, setResources] = useState<any[]>([]);
  const [staffData, setStaffData] = useState<any>(null);
  const [calendar, setCalendar] = useState<any>(null);
  const [earnings, setEarnings] = useState<any>(null);
  const [plans, setPlans] = useState<any[]>([]);
  const [toast, setToast] = useState<{ msg: string; type: 'info' | 'success' | 'error' } | null>(null);

  const [kycForm, setKycForm] = useState({
    account_holder_name: '',
    account_number_last4: '4321',
    ifsc_code: 'HDFC0000456',
    bank_name: 'HDFC Bank Indore',
    gst_number: '',
    doc_ref: '',
  });

  const showToast = useCallback((msg: string, type: 'info' | 'success' | 'error' = 'info') => {
    setToast({ msg, type });
  }, []);

  const loadWorkspace = useCallback(async () => {
    if (!user) return;
    try {
      const [mineRes, dashRes, catRes, bkRes, calRes, planRes] = await Promise.all([
        marketplaceService.getMyVendor(),
        marketplaceService.getVendorDashboard(),
        marketplaceService.getCategories(),
        marketplaceService.listBookings(),
        marketplaceService.getVendorCalendar(),
        marketplaceService.listSubscriptionPlans(),
      ]);
      setDetail(mineRes);
      setDashboard(dashRes);
      setCategories(catRes.categories ?? []);
      setBookings(bkRes.items ?? []);
      setCalendar(calRes);
      setPlans(planRes ?? []);

      // Optional permission-gated panels
      marketplaceService.listLeads('vendor').then((r) => setLeads(r.items ?? [])).catch(() => setLeads([]));
      marketplaceService.listVendorCustomers().then(setCustomers).catch(() => setCustomers([]));
      marketplaceService.listVendorResources().then(setResources).catch(() => setResources([]));
      marketplaceService.listStaffAndTasks().then(setStaffData).catch(() => setStaffData(null));
      marketplaceService.getVendorEarnings().then(setEarnings).catch(() => setEarnings(null));
    } catch {
      setDetail(null);
    }
  }, [user]);

  useEffect(() => {
    void loadWorkspace();
  }, [loadWorkspace]);

  if (authLoading) return <div className="max-w-7xl mx-auto px-4 py-12 text-sm text-muted">Loading Vendor Studio...</div>;
  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-serif text-3xl font-bold">AAYOJAN Vendor Studio</h1>
        <p className="text-sm text-muted">Sign in with your vendor business or crew staff account.</p>
        <Link href="/login" className="inline-block px-5 py-2.5 rounded-xl bg-brand text-white text-sm font-semibold">Sign In</Link>
      </div>
    );
  }

  const vendor = detail?.vendor;
  const kpis = dashboard?.kpis;

  async function handleKycUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !vendor) return;
    try {
      const uploaded = await marketplaceService.uploadFile(file, 'verification_doc', 'private', vendor._id);
      setKycForm((f) => ({ ...f, doc_ref: uploaded.file_reference }));
      showToast('Private KYC document encrypted & staged for verification!', 'success');
    } catch (err: any) {
      showToast(err.message || 'Upload failed', 'error');
    }
  }

  async function handleSubmitVerification(e: React.FormEvent) {
    e.preventDefault();
    if (!vendor) return;
    try {
      await marketplaceService.submitVerification(vendor._id, {
        documents: [
          {
            document_type: 'business_registration',
            title: 'Indore Business Registration & ID Proof',
            file_reference: kycForm.doc_ref || 'private/demo-verification-bundle.pdf',
          },
        ],
        bank_details: {
          account_holder_name: kycForm.account_holder_name || vendor.display_name,
          account_number_last4: kycForm.account_number_last4,
          ifsc_code: kycForm.ifsc_code,
          bank_name: kycForm.bank_name,
        },
        gst_number: kycForm.gst_number || null,
      });
      showToast('KYC verification submitted to Platform Admin Queue!', 'success');
      await loadWorkspace();
    } catch (err: any) {
      showToast(err.message || 'KYC submission error', 'error');
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {vendor && (
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-border">
          <div className="space-y-1">
            <span className="eyebrow">Vendor Studio</span>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-serif text-2xl sm:text-4xl font-medium text-ink">{vendor.display_name}</h1>
              <StatusBadge status={vendor.verification_status} />
            </div>
            <p className="text-sm text-muted">
              Role: <strong className="text-ink">{user.active_org_role || 'Owner'}</strong> · {vendor.primary_city_name}
            </p>
          </div>
          {vendor.verification_status === 'approved' && (
            <Link href={`/vendors/${vendor.slug}`} className="btn-secondary text-xs px-4 py-2 w-fit shrink-0">
              View Public Storefront &rarr;
            </Link>
          )}
        </div>
      )}

      {toast && <ToastBanner message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      {vendor && vendor.verification_status !== 'approved' && (
        <div className="bg-marigold-soft border border-marigold/30 rounded-2xl p-4 flex items-start gap-3 text-sm text-marigold-dark">
          <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5 text-marigold" />
          <div>
            <strong>Verification Status: {vendor.verification_status.replace(/_/g, ' ')}.</strong> Public listing stays hidden until approved by AAYOJAN Admins.
          </div>
        </div>
      )}

      {kpis && (
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
          <KpiCard label="Total Bookings" value={kpis.total_bookings} tone="neutral" />
          <KpiCard label="Confirmed" value={kpis.confirmed_bookings} tone="verified" />
          <KpiCard label="Collected Gross" value={formatINR(kpis.gross_collected_paise)} tone="accent" />
          <KpiCard label="Net Payable" value={formatINR(kpis.net_payable_paise)} tone="verified" />
          <KpiCard label="CRM Clients" value={kpis.crm_customers_count} tone="neutral" />
        </div>
      )}

      <div className="flex gap-2 overflow-x-auto no-scrollbar border-b border-border pb-3 -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap">
        {STUDIO_TABS.map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setTab(k)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 ${
              tab === k ? 'bg-brand text-white' : 'bg-surface border border-border text-muted hover:text-ink'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'overview' && vendor && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form onSubmit={handleSubmitVerification} className="bg-surface border border-border rounded-2xl p-5 sm:p-6 space-y-4">
            <h3 className="font-serif text-xl font-semibold flex items-center gap-2">
              <BadgeCheck className="w-5 h-5 text-brand" />
              KYC &amp; Payout Bank Verification
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input placeholder="Account Holder Name" value={kycForm.account_holder_name} onChange={(e) => setKycForm((f) => ({ ...f, account_holder_name: e.target.value }))} className="px-3 py-2 rounded-xl border border-border bg-canvas text-sm" />
              <input maxLength={4} placeholder="Account Last 4 Digits" value={kycForm.account_number_last4} onChange={(e) => setKycForm((f) => ({ ...f, account_number_last4: e.target.value }))} className="px-3 py-2 rounded-xl border border-border bg-canvas text-sm" />
              <input placeholder="IFSC Code" value={kycForm.ifsc_code} onChange={(e) => setKycForm((f) => ({ ...f, ifsc_code: e.target.value }))} className="px-3 py-2 rounded-xl border border-border bg-canvas text-sm" />
              <input placeholder="Bank Name" value={kycForm.bank_name} onChange={(e) => setKycForm((f) => ({ ...f, bank_name: e.target.value }))} className="px-3 py-2 rounded-xl border border-border bg-canvas text-sm" />
            </div>
            <input placeholder="GSTIN (Optional)" value={kycForm.gst_number} onChange={(e) => setKycForm((f) => ({ ...f, gst_number: e.target.value }))} className="w-full px-3 py-2 rounded-xl border border-border bg-canvas text-sm" />
            <div>
              <label className="block text-xs font-medium text-muted mb-1">Private Proof Upload (PDF / Image)</label>
              <input type="file" accept=".pdf,image/*" onChange={handleKycUpload} className="text-xs" />
            </div>
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-brand text-white text-sm font-semibold">
              Submit Verification Packet
            </button>
          </form>

          <div className="bg-surface border border-border rounded-2xl p-6 space-y-3">
            <h3 className="font-serif text-xl font-semibold">Recent Bookings &amp; Plan</h3>
            <p className="text-xs text-muted">
              Active SaaS Subscription:{' '}
              <strong className="text-brand">{dashboard?.subscription ? `Active until ${formatDateIN(dashboard.subscription.renewal_date)}` : 'Free Starter'}</strong>
            </p>
            <div className="space-y-2 pt-2">
              {bookings.slice(0, 5).map((b) => (
                <div key={b._id} className="bg-canvas rounded-xl p-3 flex justify-between items-center text-xs">
                  <div>
                    <span className="font-mono font-semibold text-brand">{b.booking_number}</span> · {formatDateIN(b.event_date)}
                    <p className="text-muted">{b.venue}</p>
                  </div>
                  <StatusBadge status={b.booking_status} />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'bookings' && (
        <div className="space-y-4">
          {bookings.map((b) => (
            <div key={b._id} className="bg-surface border border-border rounded-2xl p-5 flex flex-col md:flex-row justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-brand">{b.booking_number}</span>
                  <StatusBadge status={b.booking_status} />
                </div>
                <h4 className="font-semibold text-ink">{b.price_snapshot?.service_title} — {b.price_snapshot?.package_name}</h4>
                <p className="text-xs text-muted">{formatDateIN(b.event_date)} · {b.venue} · {b.guest_count} guests</p>
                <p className="text-xs font-medium text-ink">Total: {formatINR(b.payment_summary?.total_paise)} · Paid: {formatINR(b.payment_summary?.paid_paise)}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {['requested', 'awaiting_vendor'].includes(b.booking_status) && (
                  <>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await marketplaceService.acceptBooking(b._id);
                          showToast('Booking accepted cleanly!', 'success');
                          await loadWorkspace();
                        } catch (err: any) {
                          showToast(err.message || 'Requires booking:manage permission', 'error');
                        }
                      }}
                      className="px-3.5 py-2 rounded-xl bg-brand text-white text-xs font-semibold"
                    >
                      Accept Booking
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await marketplaceService.rejectBooking(b._id, 'Date capacity full');
                          await loadWorkspace();
                        } catch (err: any) {
                          showToast(err.message || 'Forbidden', 'error');
                        }
                      }}
                      className="px-3.5 py-2 rounded-xl border border-rose-300 text-rose-700 text-xs font-semibold"
                    >
                      Reject
                    </button>
                  </>
                )}

                {['confirmed', 'in_progress'].includes(b.booking_status) && (
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await marketplaceService.completeBooking(b._id);
                        showToast('Booking marked completed — customer can now submit verified review!', 'success');
                        await loadWorkspace();
                      } catch (err: any) {
                        showToast(err.message || 'Forbidden', 'error');
                      }
                    }}
                    className="px-3.5 py-2 rounded-xl bg-emerald-700 text-white text-xs font-semibold"
                  >
                    Mark Completed
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'services' && vendor && (
        <VendorServicesAndPortfolio
          vendorId={vendor._id}
          categories={categories}
          services={detail.services ?? []}
          portfolio={detail.portfolio ?? []}
          onRefresh={loadWorkspace}
          onToast={showToast}
        />
      )}

      {['leads', 'crm', 'resources', 'calendar', 'earnings', 'plans'].includes(tab) && (
        <VendorOperationsTabs
          tab={tab as any}
          leads={leads}
          customers={customers}
          resources={resources}
          staffData={staffData}
          calendar={calendar}
          earnings={earnings}
          plans={plans}
          onRefresh={loadWorkspace}
          onToast={showToast}
        />
      )}
    </div>
  );
}
