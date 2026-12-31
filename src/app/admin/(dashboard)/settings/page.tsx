'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CreditCard } from 'lucide-react';
import { adminService } from '@/services/admin/admin.service';
import { formatDateTimeIN } from '@/lib/admin/format';
import { AdminAlert } from '@/components/admin/ui/UiPrimitives';

const HIDDEN_SYSTEM_KEYS = new Set([
  'payment_gateway_mode',
  'razorpay_key_id',
  'razorpay_key_secret',
  'razorpay_webhook_secret',
  'payment_gateways_config',
  'cms_navigations',
  'header_navigation',
]);

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<any[]>([]);
  const [keyInput, setKeyInput] = useState('');
  const [valInput, setValInput] = useState('');
  const [alert, setAlert] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  const load = useCallback(async () => {
    const res = await adminService.listSettings();
    setSettings(res ?? []);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const otherSettings = settings.filter(
    (s) => !HIDDEN_SYSTEM_KEYS.has(s.key) && !s.key.startsWith('gateway_')
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink">Platform Runtime Settings</h1>
          <p className="text-xs text-muted">
            Configure commission defaults, Indore launch toggles, and tentative slot TTL policies
          </p>
        </div>

        <Link
          href="/admin/settings/payments"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-border bg-surface text-xs font-semibold text-ink hover:border-accent shrink-0"
        >
          <CreditCard className="w-4 h-4 text-accent" />
          Payment Gateways
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {alert && <AdminAlert message={alert.msg} type={alert.type} onClose={() => setAlert(null)} />}

      <form
        onSubmit={async (e) => {
          e.preventDefault();
          let parsedVal: unknown = valInput;
          try {
            parsedVal = JSON.parse(valInput);
          } catch {
            // keep string literal
          }
          try {
            await adminService.updateSetting(keyInput.trim(), parsedVal);
            setKeyInput('');
            setValInput('');
            setAlert({ msg: 'Setting updated and logged!', type: 'success' });
            await load();
          } catch (err: any) {
            setAlert({ msg: err.message || 'Could not save setting', type: 'error' });
          }
        }}
        className="bg-surface border border-border rounded-xl p-4 grid grid-cols-1 md:grid-cols-3 gap-3 items-end"
      >
        <input
          required
          placeholder="Setting Key (e.g. tentative_hold_minutes)"
          value={keyInput}
          onChange={(e) => setKeyInput(e.target.value)}
          className="px-3 py-2 rounded-lg border border-border bg-canvas text-xs text-ink"
        />
        <input
          required
          placeholder="Value (JSON or text)"
          value={valInput}
          onChange={(e) => setValInput(e.target.value)}
          className="px-3 py-2 rounded-lg border border-border bg-canvas text-xs text-ink"
        />
        <button type="submit" className="px-4 py-2 rounded-lg bg-accent text-white text-xs font-semibold">
          Save Setting
        </button>
      </form>

      <div className="space-y-3">
        {otherSettings.length === 0 ? (
          <div className="bg-surface border border-border rounded-xl p-6 text-center text-xs text-muted">
            No general platform settings found.
          </div>
        ) : (
          otherSettings.map((s) => (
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
          ))
        )}
      </div>
    </div>
  );
}
