'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, KeyRound, ShieldCheck } from 'lucide-react';
import { DEMO_ACCOUNTS } from '@/constants/navigation';
import { useAuth } from '@/hooks/useAuth';
import { authService } from '@/services/auth.service';
import { OtpInput } from '@/components/ui/OtpInput';
import { ToastBanner } from '@/components/ui/UiPrimitives';

export default function LoginPage() {
  const { refreshUser } = useAuth();
  const router = useRouter();
  const [target, setTarget] = useState('customer@aayojan.kodetri.com');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [debugOtp, setDebugOtp] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  function redirectByUser(u: any) {
    if (u.vendor_profile || u.active_org_role?.includes('vendor') || u.active_org_role === 'company_owner') {
      router.push('/vendor');
    } else {
      router.push('/dashboard');
    }
  }

  async function handleSendOtp() {
    if (!target.trim()) {
      setError('Please enter your registered email or mobile number');
      return;
    }
    setSending(true);
    setError(null);
    setNotice(null);
    try {
      const channel = target.includes('@') ? 'email' : 'mobile';
      const res = await authService.requestOtp(target.trim(), channel, 'login');
      setOtpSent(true);
      setDebugOtp(res.debug_otp ?? null);
      setNotice(`6-digit OTP sent to ${target.trim()}.`);
    } catch (err: any) {
      setError(err.message || 'Could not send OTP');
    } finally {
      setSending(false);
    }
  }

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await authService.verifyOtp(target.trim(), 'login', otpCode.trim());
      if (res.user) {
        await refreshUser();
        redirectByUser(res.user);
      } else {
        setError('No account found for this email or mobile. Please register first.');
      }
    } catch (err: any) {
      setError(err.message || 'OTP verification failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-6 bg-surface border border-border rounded-3xl overflow-hidden shadow-soft">
        <div className="bg-brand-dark px-6 sm:px-8 py-5 border-b border-white/10 flex items-center justify-between gap-3">
          <img src="/images/aayojan-logo.svg" alt="Aayojan" className="h-9 sm:h-10 w-auto block" />
          <span className="text-[10px] font-semibold uppercase tracking-[0.14em] px-2.5 py-1 rounded-full bg-white/[0.08] text-amber-200 border border-white/10 shrink-0">
            OTP Login
          </span>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <div>
            <h1 className="font-serif text-3xl font-bold text-ink">Sign in to Aayojan</h1>
            <p className="text-sm text-muted mt-1">
              Enter your registered email or mobile number to sign in with a one-time password.
            </p>
          </div>

          {error && <ToastBanner message={error} type="error" onClose={() => setError(null)} />}
          {notice && <ToastBanner message={notice} type="success" onClose={() => setNotice(null)} />}

          <form onSubmit={handleVerify} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-ink mb-1.5">Email or Mobile</label>
              <div className="flex gap-2">
                <input
                  required
                  placeholder="you@example.com or 9826000002"
                  value={target}
                  onChange={(e) => {
                    setTarget(e.target.value);
                    setOtpSent(false);
                    setDebugOtp(null);
                  }}
                  className="input-field flex-1"
                />
                <button
                  type="button"
                  disabled={sending}
                  onClick={() => void handleSendOtp()}
                  className="btn-secondary text-xs shrink-0 px-4"
                >
                  {sending ? 'Sending...' : otpSent ? 'Resend OTP' : 'Send OTP'}
                </button>
              </div>
            </div>

            {debugOtp && (
              <p className="text-xs text-verified bg-verified-soft px-3.5 py-2 rounded-xl font-mono">
                Dev OTP: <strong>{debugOtp}</strong>
              </p>
            )}

            <div>
              <label className="block text-xs font-semibold text-ink mb-2">6-Digit OTP</label>
              <OtpInput value={otpCode} onChange={setOtpCode} />
            </div>

            <button type="submit" disabled={loading || otpCode.length !== 6} className="btn-primary w-full py-3">
              {loading ? 'Verifying...' : 'Verify & Sign In'}
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          <p className="text-xs text-muted text-center">
            New to Aayojan?{' '}
            <Link
              href="/register"
              className="text-brand font-semibold hover:text-marigold-dark underline underline-offset-2"
            >
              Create Customer or Vendor Account
            </Link>
          </p>
        </div>
      </div>

      {/* Seeded Demo Identities */}
      <div className="lg:col-span-6 bg-sand/70 border border-border rounded-3xl p-6 sm:p-8 space-y-5 shadow-soft">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-surface border border-border text-brand flex items-center justify-center shrink-0">
            <KeyRound className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-serif text-xl font-bold text-ink">One-Click Demo Identities</h2>
            <p className="text-xs text-muted mt-1 leading-relaxed">
              Click any account below, click <strong>Send OTP</strong>, and enter{' '}
              <code className="font-mono text-ink bg-surface px-1.5 py-0.5 rounded border border-border">123456</code>{' '}
              in development mode.
            </p>
          </div>
        </div>

        <div className="space-y-2.5">
          {DEMO_ACCOUNTS.map((acc) => (
            <button
              key={acc.email}
              type="button"
              onClick={() => {
                setTarget(acc.email);
                setOtpSent(false);
                setDebugOtp(null);
                setOtpCode('');
                setNotice(null);
                setError(null);
              }}
              className="w-full text-left bg-surface hover:border-brand/40 hover:shadow-soft border border-border rounded-2xl p-3.5 flex items-center justify-between gap-3 transition-all"
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold text-ink truncate">{acc.label}</p>
                <p className="text-xs text-muted truncate">{acc.email}</p>
              </div>
              <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-canvas border border-border text-brand shrink-0">
                {acc.role}
              </span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-xs text-muted pt-2 border-t border-border/70">
          <ShieldCheck className="w-4 h-4 text-verified shrink-0" />
          <span>Development uses OTP 123456; production generates a random 6-digit OTP.</span>
        </div>
      </div>
    </div>
  );
}
