'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { authService } from '@/services/auth.service';
import { OtpInput } from '@/components/ui/OtpInput';
import { ToastBanner } from '@/components/ui/UiPrimitives';

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    mobile: '',
    account_type: 'customer_individual' as
      | 'customer_individual'
      | 'customer_business'
      | 'individual_vendor'
      | 'vendor_company',
    organization_name: '',
    city_name: 'Indore',
    gstin: '',
    marketing_whatsapp: false,
  });
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [debugOtp, setDebugOtp] = useState<string | null>(null);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function handleSendOtp() {
    if (!form.mobile.trim() || form.mobile.trim().length < 8) {
      setError('Enter a valid mobile number first');
      return;
    }
    setSendingOtp(true);
    setError(null);
    setNotice(null);
    try {
      const res = await authService.requestOtp(form.mobile.trim(), 'mobile', 'register');
      setOtpSent(true);
      setDebugOtp(res.debug_otp ?? null);
      setNotice(`6-digit OTP sent to ${form.mobile.trim()}.`);
    } catch (err: any) {
      setError(err.message || 'Could not send OTP');
    } finally {
      setSendingOtp(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await authService.verifyOtp(form.mobile.trim(), 'register', otpCode.trim());
      const user = await register({
        ...form,
        organization_name:
          form.account_type === 'customer_individual' ? undefined : form.organization_name || form.full_name,
        gstin: form.gstin || undefined,
      });
      if (user.vendor_profile) router.push('/vendor');
      else router.push('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <div className="bg-surface border border-border rounded-3xl overflow-hidden shadow-soft">
        <div className="bg-brand-dark px-6 sm:px-8 py-5 border-b border-white/10 flex items-center justify-between gap-3">
          <img src="/images/aayojan-logo.svg" alt="Aayojan" className="h-9 sm:h-10 w-auto block" />
          <span className="text-[10px] font-semibold uppercase tracking-[0.14em] px-2.5 py-1 rounded-full bg-white/[0.08] text-amber-200 border border-white/10 shrink-0">
            OTP Signup
          </span>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <div>
            <h1 className="font-serif text-3xl font-bold text-ink">Create Your Aayojan Account</h1>
            <p className="text-sm text-muted mt-1">
              Verify your mobile number with OTP — no password required.
            </p>
          </div>

          {error && <ToastBanner message={error} type="error" onClose={() => setError(null)} />}
          {notice && <ToastBanner message={notice} type="success" onClose={() => setNotice(null)} />}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-ink mb-1.5">Account Type</label>
              <select
                value={form.account_type}
                onChange={(e) => setForm((f) => ({ ...f, account_type: e.target.value as any }))}
                className="input-field"
              >
                <option value="customer_individual">Customer — Personal Celebration</option>
                <option value="customer_business">Corporate / Business Event Team</option>
                <option value="individual_vendor">Solo Vendor / Independent Artist</option>
                <option value="vendor_company">Vendor Studio / Multi-Staff Agency</option>
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-ink mb-1.5">Full Name</label>
                <input
                  required
                  placeholder="Aarav Sharma"
                  value={form.full_name}
                  onChange={(e) => setForm((f) => ({ ...f, full_name: e.target.value }))}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink mb-1.5">Email Address</label>
                <input
                  required
                  type="email"
                  placeholder="you@example.in"
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  className="input-field"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink mb-1.5">Mobile Number</label>
              <div className="flex gap-2">
                <input
                  required
                  placeholder="9826000000"
                  value={form.mobile}
                  onChange={(e) => {
                    setForm((f) => ({ ...f, mobile: e.target.value }));
                    setOtpSent(false);
                    setDebugOtp(null);
                  }}
                  className="input-field flex-1"
                />
                <button
                  type="button"
                  disabled={sendingOtp}
                  onClick={() => void handleSendOtp()}
                  className="btn-secondary text-xs shrink-0 px-4"
                >
                  {sendingOtp ? 'Sending...' : otpSent ? 'Resend OTP' : 'Send OTP'}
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

            {form.account_type !== 'customer_individual' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1.5">Business / Studio Name</label>
                  <input
                    required
                    placeholder="Studio name"
                    value={form.organization_name}
                    onChange={(e) => setForm((f) => ({ ...f, organization_name: e.target.value }))}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1.5">City</label>
                  <input
                    placeholder="Indore"
                    value={form.city_name}
                    onChange={(e) => setForm((f) => ({ ...f, city_name: e.target.value }))}
                    className="input-field"
                  />
                </div>
              </div>
            )}

            <label className="flex items-start gap-2.5 text-xs text-muted pt-1 cursor-pointer">
              <input
                type="checkbox"
                className="mt-0.5 rounded border-border text-brand focus:ring-brand"
                checked={form.marketing_whatsapp}
                onChange={(e) => setForm((f) => ({ ...f, marketing_whatsapp: e.target.checked }))}
              />
              <span>Receive booking updates &amp; seasonal event checklists via WhatsApp</span>
            </label>

            <button type="submit" disabled={loading || otpCode.length !== 6} className="btn-primary w-full py-3">
              {loading ? 'Verifying & Creating...' : 'Verify OTP & Create Account'}
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          <p className="text-xs text-muted text-center">
            Already registered?{' '}
            <Link href="/login" className="text-brand font-semibold hover:text-marigold-dark underline underline-offset-2">
              Sign In with OTP
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
