'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { adminService } from '@/services/admin/admin.service';
import { formatDateTimeIN } from '@/lib/admin/format';
import { AdminAlert } from '@/components/admin/ui/UiPrimitives';

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<any[]>([]);
  const [keyInput, setKeyInput] = useState('');
  const [valInput, setValInput] = useState('');
  const [alert, setAlert] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await adminService.listSettings();
    setSettings(res ?? []);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">Platform Runtime Settings</h1>
        <p className="text-xs text-muted">Configure commission defaults, Indore launch toggles, and tentative slot TTL policies</p>
      </div>

      {alert && <AdminAlert message={alert} type="success" onClose={() => setAlert(null)} />}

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
          setAlert('Setting updated and logged!');
          await load();
        }}
        className="bg-surface border border-border rounded-xl p-4 grid grid-cols-1 md:grid-cols-3 gap-3 items-end"
      >
        <input required placeholder="Setting Key (e.g. tentative_hold_minutes)" value={keyInput} onChange={(e) => setKeyInput(e.target.value)} className="px-3 py-2 rounded-lg border border-border bg-canvas text-xs" />
        <input required placeholder="Value (JSON or text)" value={valInput} onChange={(e) => setValInput(e.target.value)} className="px-3 py-2 rounded-lg border border-border bg-canvas text-xs" />
        <button type="submit" className="px-4 py-2 rounded-lg bg-accent text-white text-xs font-semibold">Save Setting</button>
      </form>

      <div className="space-y-3">
        {settings.map((s) => (
          <div key={s._id || s.key} className="bg-surface border border-border rounded-xl p-4 flex justify-between items-center text-xs">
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
  );
}
