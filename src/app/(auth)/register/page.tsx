'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { ToastBanner } from '@/components/ui/UiPrimitives';

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    mobile: '',
    password: '',
    account_type: 'customer_individual' as 'customer_individual' | 'customer_business' | 'individual_vendor' | 'vendor_company',
    organization_name: '',
    city_name: 'Indore',
    gstin: '',
    marketing_whatsapp: false,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const user = await register({
        ...form,
        organization_name: form.account_type === 'customer_individual' ? undefined : form.organization_name || form.full_name,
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
    <div className="max-w-xl mx-auto px-4 py-12">
      <div className="bg-surface border border-border rounded-2xl overflow-hidden shadow-xs">
        <div className="bg-[#090416] px-6 sm:px-8 py-5 border-b border-purple-500/20 flex items-center justify-between gap-3">
          <img src="/images/sarthak-logo.png" alt="Sarthak" className="h-10 sm:h-11 w-auto block" />
          <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-orange-500/15 text-orange-300 border border-orange-400/25 shrink-0">
            Get Started
          </span>
        </div>

        <div className="p-6 sm:p-8 space-y-5">
          <div>
            <h1 className="font-serif text-3xl font-bold text-ink">Create Your Sarthak Account</h1>
            <p className="text-sm text-muted mt-1">Register as an event host, corporate planner, solo artist, or agency.</p>
          </div>

        {error && <ToastBanner message={error} type="error" onClose={() => setError(null)} />}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-muted mb-1">Account Type</label>
            <select
              value={form.account_type}
              onChange={(e) => setForm((f) => ({ ...f, account_type: e.target.value as any }))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-canvas text-sm"
            >
              <option value="customer_individual">Customer — Personal Celebration</option>
              <option value="customer_business">Corporate / Business Event Team</option>
              <option value="individual_vendor">Solo Vendor / Independent Artist</option>
              <option value="vendor_company">Vendor Studio / Multi-Staff Agency</option>
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              required
              placeholder="Full Name"
              value={form.full_name}
              onChange={(e) => setForm((f) => ({ ...f, full_name: e.target.value }))}
              className="px-3.5 py-2.5 rounded-xl border border-border bg-canvas text-sm"
            />
            <input
              required
              placeholder="Mobile (+91...)"
              value={form.mobile}
              onChange={(e) => setForm((f) => ({ ...f, mobile: e.target.value }))}
              className="px-3.5 py-2.5 rounded-xl border border-border bg-canvas text-sm"
            />
          </div>

          <input
            required
            type="email"
            placeholder="Email Address"
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-canvas text-sm"
          />

          <input
            required
            type="password"
            minLength={6}
            placeholder="Password (min 6 characters)"
            value={form.password}
            onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
            className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-canvas text-sm"
          />

          {form.account_type !== 'customer_individual' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                required
                placeholder="Business / Studio Name"
                value={form.organization_name}
                onChange={(e) => setForm((f) => ({ ...f, organization_name: e.target.value }))}
                className="px-3.5 py-2.5 rounded-xl border border-border bg-canvas text-sm"
              />
              <input
                placeholder="City (e.g. Indore)"
                value={form.city_name}
                onChange={(e) => setForm((f) => ({ ...f, city_name: e.target.value }))}
                className="px-3.5 py-2.5 rounded-xl border border-border bg-canvas text-sm"
              />
            </div>
          )}

          <label className="flex items-center gap-2 text-xs text-muted">
            <input
              type="checkbox"
              checked={form.marketing_whatsapp}
              onChange={(e) => setForm((f) => ({ ...f, marketing_whatsapp: e.target.checked }))}
            />
            Receive booking updates &amp; seasonal event checklists via WhatsApp
          </label>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-brand text-white text-sm font-semibold hover:bg-brand-light disabled:opacity-60"
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

          <p className="text-xs text-muted text-center">
            Already registered?{' '}
            <Link href="/login" className="text-brand font-semibold underline">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
