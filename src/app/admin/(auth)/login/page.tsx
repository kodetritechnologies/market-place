'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { ADMIN_DEMO_CREDENTIALS } from '@/constants/adminNav';
import { useAdminAuth } from '@/hooks/useAdminAuth';
import { adminAuthService } from '@/services/admin/auth.service';
import { OtpInput } from '@/components/ui/OtpInput';
import { AdminAlert } from '@/components/admin/ui/UiPrimitives';

export default function AdminLoginPage() {
  const { loginWithOtp } = useAdminAuth();
  const router = useRouter();
  const [identifier, setIdentifier] = useState(ADMIN_DEMO_CREDENTIALS.email);
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [debugOtp, setDebugOtp] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function handleSendOtp() {
    if (!identifier.trim()) {
      setError('Enter your registered admin email or mobile');
      return;
    }
    setSending(true);
    setError(null);
    setNotice(null);
    try {
      const res = await adminAuthService.requestOtp(identifier.trim());
      setOtpSent(true);
      setDebugOtp(res.debug_otp ?? null);
      setNotice(`6-digit OTP sent to ${identifier.trim()}.`);
    } catch (err: any) {
      setError(err.message || 'Could not send admin OTP');
    } finally {
      setSending(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await loginWithOtp(identifier.trim(), otpCode.trim());
      router.push('/admin/dashboard');
    } catch (err: any) {
      setError(err.message || 'Admin OTP verification failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-canvas bg-[radial-gradient(ellipse_at_top,_rgba(200,75,49,0.12),_transparent_58%)] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md bg-surface rounded-3xl overflow-hidden shadow-panel border border-border">
        <div className="bg-sidebar px-8 py-6 border-b border-border flex items-center justify-between gap-3">
          <img
            src="/admin/images/aayojan-logo.svg"
            alt="AAYOJAN"
            className="h-10 w-auto block"
          />
          <span className="text-[10px] font-semibold uppercase tracking-[0.14em] px-2.5 py-1 rounded-full bg-gold/20 text-[#F2D59B] border border-gold/40 shrink-0">
            Admin OTP
          </span>
        </div>

        <div className="p-8 space-y-5">
          <div>
            <h1 className="font-serif text-2xl font-medium text-ink">AAYOJAN Admin Console</h1>
            <p className="text-xs text-muted mt-1">
              Super Admin &amp; Platform Ops OTP Access (dev OTP: <code className="font-mono text-marigold-dark">123456</code>)
            </p>
          </div>

          <AdminAlert message={error} type="error" onClose={() => setError(null)} />
          <AdminAlert message={notice} type="success" onClose={() => setNotice(null)} />

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-muted mb-1.5">Admin Email or Mobile</label>
              <div className="flex gap-2">
                <input
                  required
                  value={identifier}
                  onChange={(e) => {
                    setIdentifier(e.target.value);
                    setOtpSent(false);
                    setDebugOtp(null);
                  }}
                  className="flex-1 px-3.5 py-2.5 rounded-xl border border-border bg-canvas text-sm text-ink focus:outline-none focus:ring-2 focus:ring-marigold/25 focus:border-marigold"
                />
                <button
                  type="button"
                  disabled={sending}
                  onClick={() => void handleSendOtp()}
                  className="px-4 py-2 rounded-xl border border-border bg-surface-elevated text-xs font-semibold text-ink hover:border-marigold/40 hover:bg-sand shrink-0 disabled:opacity-60 transition-colors"
                >
                  {sending ? 'Sending...' : otpSent ? 'Resend' : 'Send OTP'}
                </button>
              </div>
            </div>

            {debugOtp && (
              <p className="text-xs text-verified bg-verified-soft border border-verified/30 rounded-xl px-3.5 py-2 font-mono">
                Dev OTP: <strong>{debugOtp}</strong>
              </p>
            )}

            <div>
              <label className="block text-xs font-medium text-muted mb-2">6-Digit OTP</label>
              <OtpInput value={otpCode} onChange={setOtpCode} tone="light" />
            </div>

            <button
              type="submit"
              disabled={loading || otpCode.length !== 6}
              className="btn-accent w-full py-3"
            >
              {loading ? 'Verifying...' : 'Verify & Enter Console'}
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
