'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ADMIN_DEMO_CREDENTIALS } from '@/constants/adminNav';
import { useAdminAuth } from '@/hooks/useAdminAuth';
import { AdminAlert } from '@/components/admin/ui/UiPrimitives';

export default function AdminLoginPage() {
  const { login } = useAdminAuth();
  const router = useRouter();
  const [identifier, setIdentifier] = useState(ADMIN_DEMO_CREDENTIALS.email);
  const [password, setPassword] = useState(ADMIN_DEMO_CREDENTIALS.password);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await login(identifier, password);
      router.push('/admin/dashboard');
    } catch (err: any) {
      setError(err.message || 'Admin authentication failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#070312] bg-[radial-gradient(ellipse_at_top,_rgba(124,58,237,0.18),_transparent_60%)] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md bg-surface rounded-2xl overflow-hidden shadow-2xl border border-purple-500/20">
        <div className="bg-[#090416] px-8 py-6 border-b border-purple-500/25 flex items-center justify-between gap-3">
          <img
            src="/admin/images/aayojan-logo.svg"
            alt="AAYOJAN â€” Plan, Organize, Celebrate"
            className="h-11 w-auto block"
          />
          <span className="text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-orange-500/15 text-orange-300 border border-orange-400/30 shrink-0">
            Admin
          </span>
        </div>

        <div className="p-8 space-y-6">
          <div>
            <h1 className="font-bold text-xl text-ink">AAYOJAN Admin Panel</h1>
            <p className="text-xs text-muted mt-0.5">Super Admin &amp; Platform Ops Governance</p>
          </div>

          <AdminAlert message={error} type="error" onClose={() => setError(null)} />

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-muted mb-1">Admin Email</label>
              <input
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-canvas text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/30 focus:border-purple-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted mb-1">Password</label>
              <input
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-canvas text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/30 focus:border-purple-500"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#312E81] via-[#5B21B6] to-[#7C3AED] hover:brightness-110 text-white text-sm font-semibold shadow-sm transition-all disabled:opacity-60"
            >
              {loading ? 'Authenticating...' : 'Enter Control Plane'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
