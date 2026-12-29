'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { DEMO_ACCOUNTS, APP_CONSTANTS } from '@/constants/navigation';
import { useAuth } from '@/hooks/useAuth';
import { authService } from '@/services/auth.service';
import { ToastBanner } from '@/components/ui/UiPrimitives';

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [identifier, setIdentifier] = useState('customer@sarthakevents.in');
  const [password, setPassword] = useState(APP_CONSTANTS.DEMO_PASSWORD);
  const [otpTarget, setOtpTarget] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [debugOtp, setDebugOtp] = useState<string | null>(null);
  const [mode, setMode] = useState<'password' | 'otp'>('password');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function redirectByUser(u: any) {
    if (u.vendor_profile || u.active_org_role?.includes('vendor') || u.active_org_role === 'company_owner') {
      router.push('/vendor');
    } else {
      router.push('/dashboard');
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      if (mode === 'password') {
        const user = await login(identifier, password);
        redirectByUser(user);
      } else {
        const res: any = await authService.verifyOtp(otpTarget, 'login', otpCode);
        if (res.user) redirectByUser(res.user);
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-6 bg-surface border border-border rounded-2xl overflow-hidden shadow-xs">
        <div className="bg-[#090416] px-6 sm:px-8 py-5 border-b border-purple-500/20 flex items-center justify-between gap-3">
          <img src="/images/sarthak-logo.png" alt="Sarthak" className="h-10 sm:h-11 w-auto block" />
          <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-200 border border-purple-400/30 shrink-0">
            Account Access
          </span>
        </div>

        <div className="p-6 sm:p-8 space-y-5">
          <div>
            <h1 className="font-serif text-3xl font-bold text-ink">Sign in to Sarthak</h1>
            <p className="text-sm text-muted mt-1">Manage your event workspace, bookings, quotes, or vendor studio.</p>
          </div>

        <div className="flex gap-2 bg-canvas p-1 rounded-xl border border-border">
          <button
            type="button"
            onClick={() => setMode('password')}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg ${mode === 'password' ? 'bg-surface text-brand shadow-xs' : 'text-muted'}`}
          >
            Password Login
          </button>
          <button
            type="button"
            onClick={() => setMode('otp')}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg ${mode === 'otp' ? 'bg-surface text-brand shadow-xs' : 'text-muted'}`}
          >
            OTP Login
          </button>
        </div>

        {error && <ToastBanner message={error} type="error" onClose={() => setError(null)} />}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'password' ? (
            <>
              <div>
                <label className="block text-xs font-medium text-muted mb-1">Email or Mobile</label>
                <input
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-canvas text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted mb-1">Password</label>
                <input
                  required
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-canvas text-sm"
                />
              </div>
            </>
          ) : (
            <>
              <div className="flex gap-2">
                <input
                  required
                  placeholder="Registered email or mobile"
                  value={otpTarget}
                  onChange={(e) => setOtpTarget(e.target.value)}
                  className="flex-1 px-3.5 py-2.5 rounded-xl border border-border bg-canvas text-sm"
                />
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      const res = await authService.requestOtp(
                        otpTarget,
                        otpTarget.includes('@') ? 'email' : 'mobile',
                        'login'
                      );
                      if (res.debug_otp) setDebugOtp(res.debug_otp);
                    } catch (err: any) {
                      setError(err.message);
                    }
                  }}
                  className="px-4 py-2 rounded-xl border border-brand text-brand text-xs font-semibold"
                >
                  Send OTP
                </button>
              </div>
              {debugOtp && <p className="text-xs text-emerald-700 font-mono">Dev OTP code: {debugOtp}</p>}
              <input
                required
                placeholder="Enter 6-digit OTP"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-canvas text-sm"
              />
            </>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-brand text-white text-sm font-semibold hover:bg-brand-light disabled:opacity-60"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

          <p className="text-xs text-muted text-center">
            New to Sarthak?{' '}
            <Link href="/register" className="text-brand font-semibold underline">
              Create Customer or Vendor Account
            </Link>
          </p>
        </div>
      </div>

      <div className="lg:col-span-6 bg-sand/70 border border-border rounded-2xl p-6 space-y-4">
        <h2 className="font-serif text-xl font-semibold text-ink">One-Click Seeded Demo Identities</h2>
        <p className="text-xs text-muted">
          Click any seeded account below to populate credentials (`{APP_CONSTANTS.DEMO_PASSWORD}`), or use the standalone Admin Console on port 3001.
        </p>
        <div className="space-y-2">
          {DEMO_ACCOUNTS.map((acc) => (
            <button
              key={acc.email}
              type="button"
              onClick={() => {
                setMode('password');
                setIdentifier(acc.email);
                setPassword(APP_CONSTANTS.DEMO_PASSWORD);
              }}
              className="w-full text-left bg-surface hover:border-brand/50 border border-border rounded-xl p-3 flex items-center justify-between gap-2 transition-colors"
            >
              <div>
                <p className="text-sm font-semibold text-ink">{acc.label}</p>
                <p className="text-xs text-muted">{acc.email}</p>
              </div>
              <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-canvas border border-border text-muted">
                {acc.role}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
