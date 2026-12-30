'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, KeyRound, ShieldCheck } from 'lucide-react';
import { DEMO_ACCOUNTS, APP_CONSTANTS } from '@/constants/navigation';
import { useAuth } from '@/hooks/useAuth';
import { authService } from '@/services/auth.service';
import { ToastBanner } from '@/components/ui/UiPrimitives';

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [identifier, setIdentifier] = useState('customer@aayojan.kodetri.com');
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
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-6 bg-surface border border-border rounded-3xl overflow-hidden shadow-soft">
        <div className="bg-brand-dark px-6 sm:px-8 py-5 border-b border-white/10 flex items-center justify-between gap-3">
          <img src="/images/aayojan-logo.svg" alt="AAYOJAN" className="h-9 sm:h-10 w-auto block" />
          <span className="text-[10px] font-semibold uppercase tracking-[0.14em] px-2.5 py-1 rounded-full bg-white/[0.08] text-amber-200 border border-white/10 shrink-0">
            Account Access
          </span>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <div>
            <h1 className="font-serif text-3xl font-bold text-ink">Sign in to AAYOJAN</h1>
            <p className="text-sm text-muted mt-1">
              Manage your event workspace, bookings, quotes, or vendor studio.
            </p>
          </div>

          <div className="flex gap-1.5 bg-canvas p-1 rounded-xl border border-border">
            <button
              type="button"
              onClick={() => setMode('password')}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
                mode === 'password' ? 'bg-surface text-brand shadow-soft' : 'text-muted hover:text-ink'
              }`}
            >
              Password Login
            </button>
            <button
              type="button"
              onClick={() => setMode('otp')}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
                mode === 'otp' ? 'bg-surface text-brand shadow-soft' : 'text-muted hover:text-ink'
              }`}
            >
              OTP Login
            </button>
          </div>

          {error && <ToastBanner message={error} type="error" onClose={() => setError(null)} />}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'password' ? (
              <>
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1.5">Email or Mobile</label>
                  <input
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1.5">Password</label>
                  <input
                    required
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="input-field"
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
                    className="input-field flex-1"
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
                    className="btn-secondary text-xs shrink-0"
                  >
                    Send OTP
                  </button>
                </div>
                {debugOtp && (
                  <p className="text-xs text-verified bg-verified-soft px-3 py-2 rounded-lg font-mono">
                    Dev OTP code: {debugOtp}
                  </p>
                )}
                <input
                  required
                  placeholder="Enter 6-digit OTP"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  className="input-field"
                />
              </>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full py-3">
              {loading ? 'Signing in...' : 'Sign In'}
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          <p className="text-xs text-muted text-center">
            New to AAYOJAN?{' '}
            <Link href="/register" className="text-brand font-semibold hover:text-marigold-dark underline underline-offset-2">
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
              Click any seeded account below to populate credentials (
              <code className="font-mono text-ink bg-surface px-1.5 py-0.5 rounded border border-border">
                {APP_CONSTANTS.DEMO_PASSWORD}
              </code>
              ).
            </p>
          </div>
        </div>

        <div className="space-y-2.5">
          {DEMO_ACCOUNTS.map((acc) => (
            <button
              key={acc.email}
              type="button"
              onClick={() => {
                setMode('password');
                setIdentifier(acc.email);
                setPassword(APP_CONSTANTS.DEMO_PASSWORD);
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
          <span>Role-based access controls protect customer, vendor, and admin workspaces.</span>
        </div>
      </div>
    </div>
  );
}
