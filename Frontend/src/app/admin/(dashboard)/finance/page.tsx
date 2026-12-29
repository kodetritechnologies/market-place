'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { adminService } from '@/services/admin/admin.service';
import { formatDateTimeIN, formatINR } from '@/lib/admin/format';
import { AdminAlert, AdminStatusBadge } from '@/components/admin/ui/UiPrimitives';
import { AdminDataTable } from '@/components/admin/tables/AdminDataTable';

export default function AdminFinancePage() {
  const [tab, setTab] = useState<'payments' | 'commissions' | 'payouts' | 'subscriptions'>('commissions');
  const [payments, setPayments] = useState<any[]>([]);
  const [commissions, setCommissions] = useState<any[]>([]);
  const [payouts, setPayouts] = useState<any[]>([]);
  const [subData, setSubData] = useState<any>({ plans: [], subscriptions: [] });
  const [alert, setAlert] = useState<string | null>(null);

  const load = useCallback(async () => {
    const [pm, cm, py, sb] = await Promise.all([
      adminService.listPayments(),
      adminService.listCommissions(),
      adminService.listPayouts(),
      adminService.listSubscriptions(),
    ]);
    setPayments(pm.items ?? []);
    setCommissions(cm.items ?? []);
    setPayouts(py.items ?? []);
    setSubData(sb ?? { plans: [], subscriptions: [] });
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-ink">Financial Ledger, Commissions &amp; Payouts</h1>
        <p className="text-xs text-muted">Integer paise accounting across gateway captures, commissions, settlements, and SaaS plans</p>
      </div>

      {alert && <AdminAlert message={alert} type="success" onClose={() => setAlert(null)} />}

      <div className="flex flex-wrap gap-2">
        {(['commissions', 'payments', 'payouts', 'subscriptions'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold capitalize ${tab === t ? 'bg-accent text-white' : 'bg-surface border border-border text-muted'}`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'commissions' && (
        <AdminDataTable
          rows={commissions}
          columns={[
            { key: 'gross_amount_paise', header: 'Gross Booking', render: (c) => formatINR(c.gross_amount_paise) },
            { key: 'commission_rate_bps', header: 'Fee Rate', render: (c) => `${(c.commission_rate_bps / 100).toFixed(1)}%` },
            { key: 'commission_amount_paise', header: 'Platform Fee', render: (c) => formatINR(c.commission_amount_paise) },
            { key: 'net_payable_paise', header: 'Net Vendor Payable', render: (c) => <strong className="text-ink">{formatINR(c.net_payable_paise)}</strong> },
            { key: 'status', header: 'Ledger Status', render: (c) => <AdminStatusBadge status={c.status} /> },
            {
              key: 'settle',
              header: 'Payout Action',
              render: (c) =>
                c.status === 'accrued' ? (
                  <button
                    type="button"
                    onClick={async () => {
                      await adminService.processPayout({
                        vendor_id: c.vendor_id,
                        booking_ids: [c.booking_id],
                        notes: 'Settled from Admin Finance Ledger',
                      });
                      setAlert(`Payout disbursed (${formatINR(c.net_payable_paise)})!`);
                      await load();
                    }}
                    className="px-3 py-1 rounded-lg bg-emerald-700 text-white text-[11px] font-semibold"
                  >
                    Settle Payout
                  </button>
                ) : (
                  <span className="text-xs text-muted">Settled</span>
                ),
            },
          ]}
        />
      )}

      {tab === 'payments' && (
        <AdminDataTable
          rows={payments}
          columns={[
            { key: 'receipt_number', header: 'Receipt / Order', render: (p) => <div><p className="font-mono font-semibold">{p.receipt_number || p.gateway_order_id}</p><p className="text-[11px] text-muted">{p.gateway_payment_id || 'Pending capture'}</p></div> },
            { key: 'gateway', header: 'Gateway' },
            { key: 'payment_type', header: 'Type' },
            { key: 'amount_paise', header: 'Amount', render: (p) => formatINR(p.amount_paise) },
            { key: 'payment_status', header: 'Status', render: (p) => <AdminStatusBadge status={p.payment_status} /> },
            { key: 'created_at', header: 'Created', render: (p) => formatDateTimeIN(p.created_at) },
          ]}
        />
      )}

      {tab === 'payouts' && (
        <AdminDataTable
          rows={payouts}
          columns={[
            { key: 'payout_reference', header: 'Reference #' },
            { key: 'amount_paise', header: 'Amount', render: (p) => formatINR(p.amount_paise) },
            { key: 'payout_status', header: 'Status', render: (p) => <AdminStatusBadge status={p.payout_status} /> },
            { key: 'processed_at', header: 'Processed', render: (p) => formatDateTimeIN(p.processed_at) },
          ]}
        />
      )}

      {tab === 'subscriptions' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {subData.plans?.map((pl: any) => (
              <div key={pl._id} className="bg-surface border border-border rounded-xl p-4 space-y-2">
                <div className="flex justify-between">
                  <h3 className="font-bold text-sm">{pl.name}</h3>
                  <AdminStatusBadge status={pl.status} />
                </div>
                <p className="text-lg font-bold text-accent">{formatINR(pl.price_paise)} / {pl.billing_period}</p>
                <p className="text-xs text-muted">{pl.description}</p>
              </div>
            ))}
          </div>
          <AdminDataTable
            rows={subData.subscriptions ?? []}
            columns={[
              { key: 'vendor_id', header: 'Vendor ID' },
              { key: 'billing_period', header: 'Period' },
              { key: 'price_paise', header: 'Amount', render: (s) => formatINR(s.price_paise) },
              { key: 'renewal_date', header: 'Renewal', render: (s) => formatDateTimeIN(s.renewal_date) },
              { key: 'status', header: 'Status', render: (s) => <AdminStatusBadge status={s.status} /> },
            ]}
          />
        </div>
      )}
    </div>
  );
}
