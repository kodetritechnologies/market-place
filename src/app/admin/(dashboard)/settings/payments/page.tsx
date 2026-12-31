'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { CreditCard, Pencil, Plus, ShieldCheck, Trash2, X } from 'lucide-react';
import { adminService } from '@/services/admin/admin.service';
import { formatDateTimeIN } from '@/lib/admin/format';
import { AdminAlert, AdminStatusBadge } from '@/components/admin/ui/UiPrimitives';
import { AdminDataTable } from '@/components/admin/tables/AdminDataTable';

interface PaymentGatewayItem {
  id: string;
  name: string;
  provider: 'razorpay' | 'stripe' | 'phonepe' | 'cashfree' | 'custom';
  mode: 'sandbox' | 'live';
  is_active: boolean;
  key_id: string;
  secret_configured: boolean;
  webhook_configured: boolean;
  updated_at?: string | null;
}

const DEFAULT_GATEWAYS: PaymentGatewayItem[] = [
  {
    id: 'razorpay',
    name: 'Razorpay',
    provider: 'razorpay',
    mode: 'sandbox',
    is_active: true,
    key_id: '',
    secret_configured: false,
    webhook_configured: false,
    updated_at: null,
  },
];

function toProviderId(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

export default function AdminPaymentGatewaysPage() {
  const [gateways, setGateways] = useState<PaymentGatewayItem[]>(DEFAULT_GATEWAYS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [alert, setAlert] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [isNew, setIsNew] = useState(false);
  const [draft, setDraft] = useState({
    id: 'razorpay',
    name: 'Razorpay',
    provider: 'razorpay' as PaymentGatewayItem['provider'],
    mode: 'sandbox' as 'sandbox' | 'live',
    is_active: true,
    key_id: '',
    key_secret: '',
    webhook_secret: '',
    secret_configured: false,
    webhook_configured: false,
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const list = (await adminService.listSettings()) ?? [];
      const byKey = new Map<string, any>();
      for (const s of list) byKey.set(s.key, s);

      const savedList = Array.isArray(byKey.get('payment_gateways_config')?.value)
        ? (byKey.get('payment_gateways_config')?.value as Array<Partial<PaymentGatewayItem>>)
        : [];

      const rzpMode = byKey.get('payment_gateway_mode')?.value === 'razorpay' ? 'live' : 'sandbox';
      const rzpEntry: PaymentGatewayItem = {
        id: 'razorpay',
        name: 'Razorpay',
        provider: 'razorpay',
        mode: rzpMode,
        is_active: true,
        key_id: String(byKey.get('razorpay_key_id')?.value ?? ''),
        secret_configured: Boolean(byKey.get('razorpay_key_secret')?.is_configured),
        webhook_configured: Boolean(byKey.get('razorpay_webhook_secret')?.is_configured),
        updated_at: byKey.get('razorpay_key_id')?.updated_at || byKey.get('payment_gateway_mode')?.updated_at || null,
      };

      const savedRzp = savedList.find((g) => g.id === 'razorpay');
      if (savedRzp && typeof savedRzp.is_active === 'boolean') {
        rzpEntry.is_active = savedRzp.is_active;
      }

      const otherGateways: PaymentGatewayItem[] = savedList
        .filter((g) => g && g.id && g.id !== 'razorpay')
        .map((g) => {
          const gid = String(g.id);
          return {
            id: gid,
            name: String(g.name || gid),
            provider: (g.provider as PaymentGatewayItem['provider']) || 'custom',
            mode: g.mode === 'live' ? 'live' : 'sandbox',
            is_active: g.is_active !== false,
            key_id: String(byKey.get(`gateway_${gid}_key_id`)?.value ?? g.key_id ?? ''),
            secret_configured: Boolean(byKey.get(`gateway_${gid}_key_secret`)?.is_configured),
            webhook_configured: Boolean(byKey.get(`gateway_${gid}_webhook_secret`)?.is_configured),
            updated_at: byKey.get(`gateway_${gid}_key_id`)?.updated_at ?? g.updated_at ?? null,
          };
        });

      setGateways([rzpEntry, ...otherGateways]);
    } catch (err: any) {
      setAlert({ msg: err.message || 'Could not load payment gateways', type: 'error' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function openAddModal() {
    setIsNew(true);
    setDraft({
      id: '',
      name: '',
      provider: 'stripe',
      mode: 'sandbox',
      is_active: true,
      key_id: '',
      key_secret: '',
      webhook_secret: '',
      secret_configured: false,
      webhook_configured: false,
    });
    setModalOpen(true);
  }

  function openEditModal(gw: PaymentGatewayItem) {
    setIsNew(false);
    setDraft({
      id: gw.id,
      name: gw.name,
      provider: gw.provider,
      mode: gw.mode,
      is_active: gw.is_active,
      key_id: gw.key_id,
      key_secret: '',
      webhook_secret: '',
      secret_configured: gw.secret_configured,
      webhook_configured: gw.webhook_configured,
    });
    setModalOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const gid = isNew ? toProviderId(draft.id || draft.name) : draft.id;
    const gname = draft.name.trim();
    if (!gid || !gname) {
      setAlert({ msg: 'Gateway name is required.', type: 'error' });
      return;
    }
    if (isNew && gateways.some((g) => g.id === gid)) {
      setAlert({ msg: `Gateway "${gid}" already exists.`, type: 'error' });
      return;
    }

    setSaving(true);
    setAlert(null);
    try {
      const nowIso = new Date().toISOString();

      if (gid === 'razorpay') {
        // Keep exact backward-compatible DB keys used by backend payment.service.ts
        await Promise.all([
          adminService.updateSetting(
            'payment_gateway_mode',
            draft.mode === 'live' ? 'razorpay' : 'sandbox',
            'Active payment gateway mode (sandbox or razorpay)'
          ),
          adminService.updateSetting('razorpay_key_id', draft.key_id.trim(), 'Razorpay API Key ID'),
          ...(draft.key_secret.trim()
            ? [
                adminService.updateSetting(
                  'razorpay_key_secret',
                  draft.key_secret.trim(),
                  'Razorpay API Key Secret (masked)'
                ),
              ]
            : []),
          ...(draft.webhook_secret.trim()
            ? [
                adminService.updateSetting(
                  'razorpay_webhook_secret',
                  draft.webhook_secret.trim(),
                  'Razorpay Webhook Signing Secret (masked)'
                ),
              ]
            : []),
        ]);
      } else {
        await Promise.all([
          adminService.updateSetting(
            `gateway_${gid}_key_id`,
            draft.key_id.trim(),
            `${gname} Public / Merchant Key ID`
          ),
          ...(draft.key_secret.trim()
            ? [
                adminService.updateSetting(
                  `gateway_${gid}_key_secret`,
                  draft.key_secret.trim(),
                  `${gname} Secret Key (masked)`
                ),
              ]
            : []),
          ...(draft.webhook_secret.trim()
            ? [
                adminService.updateSetting(
                  `gateway_${gid}_webhook_secret`,
                  draft.webhook_secret.trim(),
                  `${gname} Webhook Secret (masked)`
                ),
              ]
            : []),
        ]);
      }

      const nextMeta = isNew
        ? [
            ...gateways.map(({ id, name, provider, mode, is_active, key_id, updated_at }) => ({
              id,
              name,
              provider,
              mode,
              is_active,
              key_id,
              updated_at: updated_at ?? null,
            })),
            {
              id: gid,
              name: gname,
              provider: draft.provider,
              mode: draft.mode,
              is_active: draft.is_active,
              key_id: draft.key_id.trim(),
              updated_at: nowIso,
            },
          ]
        : gateways.map((g) =>
            g.id === gid
              ? {
                  id: g.id,
                  name: gname,
                  provider: draft.provider,
                  mode: draft.mode,
                  is_active: draft.is_active,
                  key_id: draft.key_id.trim(),
                  updated_at: nowIso,
                }
              : {
                  id: g.id,
                  name: g.name,
                  provider: g.provider,
                  mode: g.mode,
                  is_active: g.is_active,
                  key_id: g.key_id,
                  updated_at: g.updated_at ?? null,
                }
          );

      await adminService.updateSetting(
        'payment_gateways_config',
        nextMeta,
        'Configured payment gateway providers list'
      );

      setModalOpen(false);
      setAlert({ msg: `${gname} gateway settings saved securely in MongoDB.`, type: 'success' });
      await load();
    } catch (err: any) {
      setAlert({ msg: err.message || 'Could not save payment gateway settings.', type: 'error' });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(gw: PaymentGatewayItem) {
    if (gw.id === 'razorpay') return;
    setSaving(true);
    setAlert(null);
    try {
      const nextMeta = gateways
        .filter((g) => g.id !== gw.id)
        .map(({ id, name, provider, mode, is_active, key_id, updated_at }) => ({
          id,
          name,
          provider,
          mode,
          is_active,
          key_id,
          updated_at: updated_at ?? null,
        }));
      await adminService.updateSetting(
        'payment_gateways_config',
        nextMeta,
        'Configured payment gateway providers list'
      );
      setAlert({ msg: `${gw.name} removed from gateways list.`, type: 'success' });
      await load();
    } catch (err: any) {
      setAlert({ msg: err.message || 'Could not remove gateway.', type: 'error' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-accent/15 text-accent flex items-center justify-center shrink-0">
            <CreditCard className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-ink">Payment Gateways</h1>
            <p className="text-xs text-muted">
              Manage Razorpay and future payment providers. Secrets are masked &amp; redacted from audit logs.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-accent text-white text-xs font-semibold hover:opacity-95 shrink-0"
        >
          <Plus className="w-4 h-4" />
          Add Gateway
        </button>
      </div>

      {alert && <AdminAlert message={alert.msg} type={alert.type} onClose={() => setAlert(null)} />}

      {loading ? (
        <div className="text-sm text-muted py-6">Loading payment gateways...</div>
      ) : (
        <AdminDataTable
          rows={gateways}
          emptyLabel="No payment gateways configured."
          columns={[
            {
              key: 'name',
              header: 'Gateway',
              render: (gw: PaymentGatewayItem) => (
                <div>
                  <p className="font-semibold text-ink">{gw.name}</p>
                  <p className="text-[11px] font-mono text-muted">{gw.id}</p>
                </div>
              ),
            },
            {
              key: 'mode',
              header: 'Mode',
              render: (gw: PaymentGatewayItem) => (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-canvas border border-border text-ink capitalize">
                  <ShieldCheck className="w-3 h-3 text-accent" />
                  {gw.mode}
                </span>
              ),
            },
            {
              key: 'credentials',
              header: 'Key Status',
              render: (gw: PaymentGatewayItem) => (
                <div className="text-[11px] space-y-0.5">
                  <p className="font-mono text-ink truncate max-w-[180px]">
                    {gw.key_id || <span className="text-muted">Key ID not set</span>}
                  </p>
                  <p className="text-muted">
                    Secret: {gw.secret_configured ? 'Configured' : 'Not set'} · Webhook:{' '}
                    {gw.webhook_configured ? 'Configured' : 'Not set'}
                  </p>
                </div>
              ),
            },
            {
              key: 'updated_at',
              header: 'Updated At',
              render: (gw: PaymentGatewayItem) => (
                <span className="text-xs text-muted whitespace-nowrap">
                  {gw.updated_at ? formatDateTimeIN(gw.updated_at) : '-'}
                </span>
              ),
            },
            {
              key: 'status',
              header: 'Status',
              render: (gw: PaymentGatewayItem) => (
                <AdminStatusBadge status={gw.is_active ? 'active' : 'hidden'} />
              ),
            },
            {
              key: 'actions',
              header: 'Actions',
              render: (gw: PaymentGatewayItem) => (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEditModal(gw)}
                    disabled={saving}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-border bg-canvas text-[11px] font-semibold text-ink hover:border-accent"
                  >
                    <Pencil className="w-3 h-3" />
                    Configure
                  </button>
                  {gw.id !== 'razorpay' && (
                    <button
                      type="button"
                      onClick={() => void handleDelete(gw)}
                      disabled={saving}
                      title="Delete gateway"
                      aria-label="Delete gateway"
                      className="p-1.5 rounded-lg border border-border bg-canvas text-rose-600 hover:bg-rose-50 disabled:opacity-40"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ),
            },
          ]}
        />
      )}

      {/* Separate Configure / Add Payment Gateway Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 backdrop-enter"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-surface border border-border rounded-2xl w-full max-w-lg shadow-lift overflow-hidden modal-enter">
            <div className="px-5 py-4 border-b border-border flex items-center justify-between gap-3">
              <div>
                <h2 className="font-bold text-base text-ink">
                  {isNew ? 'Add Payment Gateway' : `Configure ${draft.name}`}
                </h2>
                <p className="text-xs text-muted">
                  Credentials are stored securely in MongoDB <code className="font-mono">platform_settings</code>.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-muted hover:text-ink hover:bg-canvas"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-5 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block font-semibold text-ink">Provider</label>
                  <select
                    disabled={!isNew}
                    value={draft.provider}
                    onChange={(e) => {
                      const p = e.target.value as PaymentGatewayItem['provider'];
                      const labels: Record<PaymentGatewayItem['provider'], string> = {
                        razorpay: 'Razorpay',
                        stripe: 'Stripe',
                        phonepe: 'PhonePe',
                        cashfree: 'Cashfree',
                        custom: '',
                      };
                      setDraft((d) => ({
                        ...d,
                        provider: p,
                        name: isNew && !d.name ? labels[p] : d.name,
                        id: isNew && p !== 'custom' ? p : d.id,
                      }));
                    }}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-canvas text-ink disabled:opacity-60"
                  >
                    <option value="razorpay">Razorpay</option>
                    <option value="stripe">Stripe</option>
                    <option value="phonepe">PhonePe</option>
                    <option value="cashfree">Cashfree</option>
                    <option value="custom">Custom Gateway</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block font-semibold text-ink">Display Name *</label>
                  <input
                    required
                    value={draft.name}
                    onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
                    placeholder="e.g. Stripe"
                    className="w-full px-3 py-2 rounded-lg border border-border bg-canvas text-ink"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block font-semibold text-ink">Mode</label>
                  <select
                    value={draft.mode}
                    onChange={(e) =>
                      setDraft((d) => ({
                        ...d,
                        mode: e.target.value === 'live' ? 'live' : 'sandbox',
                      }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-border bg-canvas text-ink"
                  >
                    <option value="sandbox">sandbox (Test / Simulation)</option>
                    <option value="live">live (Production Credentials)</option>
                  </select>
                </div>

                <div className="space-y-1 flex flex-col justify-end pb-2">
                  <label className="inline-flex items-center gap-2 cursor-pointer text-ink font-medium">
                    <input
                      type="checkbox"
                      checked={draft.is_active}
                      onChange={(e) => setDraft((d) => ({ ...d, is_active: e.target.checked }))}
                    />
                    Active gateway
                  </label>
                </div>
              </div>

              <div className="space-y-1">
                <label className="block font-semibold text-ink">Key ID / Merchant ID</label>
                <input
                  value={draft.key_id}
                  onChange={(e) => setDraft((d) => ({ ...d, key_id: e.target.value }))}
                  placeholder={draft.provider === 'razorpay' ? 'rzp_live_... or rzp_test_...' : 'Enter public/merchant key'}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-canvas text-ink font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="block font-semibold text-ink">
                  API Secret{' '}
                  <span className="text-[10px] font-normal text-accent">
                    {draft.secret_configured ? '(configured — leave blank to keep)' : '(not set)'}
                  </span>
                </label>
                <input
                  type="password"
                  autoComplete="new-password"
                  value={draft.key_secret}
                  onChange={(e) => setDraft((d) => ({ ...d, key_secret: e.target.value }))}
                  placeholder={draft.secret_configured ? '•••••••• (enter new to rotate)' : 'Enter secret key'}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-canvas text-ink font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="block font-semibold text-ink">
                  Webhook Secret{' '}
                  <span className="text-[10px] font-normal text-accent">
                    {draft.webhook_configured ? '(configured — leave blank to keep)' : '(not set)'}
                  </span>
                </label>
                <input
                  type="password"
                  autoComplete="new-password"
                  value={draft.webhook_secret}
                  onChange={(e) => setDraft((d) => ({ ...d, webhook_secret: e.target.value }))}
                  placeholder={draft.webhook_configured ? '•••••••• (enter new to rotate)' : 'Enter webhook secret'}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-canvas text-ink font-mono"
                />
              </div>

              <div className="pt-3 border-t border-border flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-border bg-canvas text-xs font-semibold text-ink"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 rounded-lg bg-accent text-white text-xs font-semibold disabled:opacity-50"
                >
                  {saving ? 'Saving...' : isNew ? 'Add Gateway' : 'Save Credentials'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
