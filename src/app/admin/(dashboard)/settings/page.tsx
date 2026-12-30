'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { CreditCard, ShieldCheck } from 'lucide-react';
import { adminService } from '@/services/admin/admin.service';
import { formatDateTimeIN } from '@/lib/admin/format';
import { AdminAlert } from '@/components/admin/ui/UiPrimitives';

const PAYMENT_SETTING_KEYS = new Set([
  'payment_gateway_mode',
  'razorpay_key_id',
  'razorpay_key_secret',
  'razorpay_webhook_secret',
]);

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<any[]>([]);
  const [keyInput, setKeyInput] = useState('');
  const [valInput, setValInput] = useState('');
  const [alert, setAlert] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);
  const [savingPayment, setSavingPayment] = useState(false);

  const [paymentForm, setPaymentForm] = useState({
    payment_gateway_mode: 'sandbox' as 'sandbox' | 'razorpay',
    razorpay_key_id: '',
    razorpay_key_secret: '',
    razorpay_webhook_secret: '',
  });
  const [secretStatus, setSecretStatus] = useState({
    key_secret_configured: false,
    webhook_secret_configured: false,
  });

  const load = useCallback(async () => {
    const res = await adminService.listSettings();
    const list = res ?? [];
    setSettings(list);

    const byKey = new Map<string, any>();
    for (const s of list) byKey.set(s.key, s);

    const modeVal = byKey.get('payment_gateway_mode')?.value;
    setPaymentForm((prev) => ({
      ...prev,
      payment_gateway_mode: modeVal === 'razorpay' ? 'razorpay' : 'sandbox',
      razorpay_key_id: String(byKey.get('razorpay_key_id')?.value ?? ''),
      razorpay_key_secret: '',
      razorpay_webhook_secret: '',
    }));
    setSecretStatus({
      key_secret_configured: Boolean(byKey.get('razorpay_key_secret')?.is_configured),
      webhook_secret_configured: Boolean(byKey.get('razorpay_webhook_secret')?.is_configured),
    });
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleSavePayment(e: React.FormEvent) {
    e.preventDefault();
    setSavingPayment(true);
    setAlert(null);
    try {
      await Promise.all([
        adminService.updateSetting(
          'payment_gateway_mode',
          paymentForm.payment_gateway_mode,
          'Active payment gateway mode (sandbox or razorpay)'
        ),
        adminService.updateSetting(
          'razorpay_key_id',
          paymentForm.razorpay_key_id.trim(),
          'Razorpay API Key ID'
        ),
        ...(paymentForm.razorpay_key_secret.trim()
          ? [
              adminService.updateSetting(
                'razorpay_key_secret',
                paymentForm.razorpay_key_secret.trim(),
                'Razorpay API Key Secret (masked)'
              ),
            ]
          : []),
        ...(paymentForm.razorpay_webhook_secret.trim()
          ? [
              adminService.updateSetting(
                'razorpay_webhook_secret',
                paymentForm.razorpay_webhook_secret.trim(),
                'Razorpay Webhook Signing Secret (masked)'
              ),
            ]
          : []),
      ]);
      setAlert({ msg: 'Payment gateway credentials saved securely in MongoDB.', type: 'success' });
      await load();
    } catch (err: any) {
      setAlert({ msg: err.message || 'Could not save payment settings', type: 'error' });
    } finally {
      setSavingPayment(false);
    }
  }

  const otherSettings = settings.filter((s) => !PAYMENT_SETTING_KEYS.has(s.key));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">Platform Runtime Settings</h1>
        <p className="text-xs text-muted">
          Configure Razorpay payment credentials, commission defaults, Indore launch toggles, and tentative slot TTL policies
        </p>
      </div>

      {alert && <AdminAlert message={alert.msg} type={alert.type} onClose={() => setAlert(null)} />}

      {/* Dedicated Payment Gateway (Razorpay) Section */}
      <form
        onSubmit={handleSavePayment}
        className="bg-surface border border-border rounded-xl p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-border/70">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-accent/15 text-accent flex items-center justify-center">
              <CreditCard className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-ink">Payment Settings (Razorpay)</h2>
              <p className="text-[11px] text-muted">
                Stored in MongoDB <code className="font-mono">platform_settings</code> — secrets are masked and redacted from audit logs
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
            <ShieldCheck className="w-3.5 h-3.5" />
            Mode: {paymentForm.payment_gateway_mode}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block font-medium text-muted mb-1">Gateway Mode</label>
            <select
              value={paymentForm.payment_gateway_mode}
              onChange={(e) =>
                setPaymentForm((f) => ({
                  ...f,
                  payment_gateway_mode: e.target.value === 'razorpay' ? 'razorpay' : 'sandbox',
                }))
              }
              className="w-full px-3 py-2 rounded-lg border border-border bg-canvas text-ink"
            >
              <option value="sandbox">sandbox (Test / Local Simulation)</option>
              <option value="razorpay">razorpay (Live Razorpay Credentials)</option>
            </select>
          </div>

          <div>
            <label className="block font-medium text-muted mb-1">Razorpay Key ID</label>
            <input
              placeholder="rzp_live_... or rzp_test_..."
              value={paymentForm.razorpay_key_id}
              onChange={(e) => setPaymentForm((f) => ({ ...f, razorpay_key_id: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg border border-border bg-canvas text-ink font-mono"
            />
          </div>

          <div>
            <label className="block font-medium text-muted mb-1">
              Razorpay Key Secret{' '}
              <span className="text-[10px] font-normal text-accent">
                {secretStatus.key_secret_configured ? '(configured — leave blank to keep)' : '(not set)'}
              </span>
            </label>
            <input
              type="password"
              autoComplete="new-password"
              placeholder={secretStatus.key_secret_configured ? '•••••••• (enter new to rotate)' : 'Enter Razorpay Key Secret'}
              value={paymentForm.razorpay_key_secret}
              onChange={(e) => setPaymentForm((f) => ({ ...f, razorpay_key_secret: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg border border-border bg-canvas text-ink font-mono"
            />
          </div>

          <div>
            <label className="block font-medium text-muted mb-1">
              Razorpay Webhook Secret{' '}
              <span className="text-[10px] font-normal text-accent">
                {secretStatus.webhook_secret_configured ? '(configured — leave blank to keep)' : '(not set)'}
              </span>
            </label>
            <input
              type="password"
              autoComplete="new-password"
              placeholder={secretStatus.webhook_secret_configured ? '•••••••• (enter new to rotate)' : 'Enter Webhook Secret'}
              value={paymentForm.razorpay_webhook_secret}
              onChange={(e) => setPaymentForm((f) => ({ ...f, razorpay_webhook_secret: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg border border-border bg-canvas text-ink font-mono"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={savingPayment}
            className="px-5 py-2 rounded-lg bg-accent text-white text-xs font-semibold hover:brightness-110 disabled:opacity-60"
          >
            {savingPayment ? 'Saving...' : 'Save Payment Settings'}
          </button>
        </div>
      </form>

      {/* Generic Runtime Settings */}
      <div className="space-y-3">
        <h2 className="text-sm font-bold text-ink">General Platform Settings</h2>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            let parsedVal: unknown = valInput;
            try {
              parsedVal = JSON.parse(valInput);
            } catch {
              // keep string literal
            }
            await adminService.updateSetting(keyInput, parsedVal);
            setKeyInput('');
            setValInput('');
            setAlert({ msg: 'Setting updated and logged!', type: 'success' });
            await load();
          }}
          className="bg-surface border border-border rounded-xl p-4 grid grid-cols-1 md:grid-cols-3 gap-3 items-end"
        >
          <input
            required
            placeholder="Setting Key (e.g. tentative_hold_minutes)"
            value={keyInput}
            onChange={(e) => setKeyInput(e.target.value)}
            className="px-3 py-2 rounded-lg border border-border bg-canvas text-xs"
          />
          <input
            required
            placeholder="Value (JSON or text)"
            value={valInput}
            onChange={(e) => setValInput(e.target.value)}
            className="px-3 py-2 rounded-lg border border-border bg-canvas text-xs"
          />
          <button type="submit" className="px-4 py-2 rounded-lg bg-accent text-white text-xs font-semibold">
            Save Setting
          </button>
        </form>

        <div className="space-y-3">
          {otherSettings.map((s) => (
            <div
              key={s._id || s.key}
              className="bg-surface border border-border rounded-xl p-4 flex justify-between items-center text-xs"
            >
              <div>
                <p className="font-mono font-bold text-accent">{s.key}</p>
                <p className="text-muted">{s.description || 'Platform configuration flag'}</p>
              </div>
              <div className="text-right">
                <p className="font-mono font-semibold text-ink">{JSON.stringify(s.value)}</p>
                <p className="text-[11px] text-muted">{formatDateTimeIN(s.updated_at)}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
