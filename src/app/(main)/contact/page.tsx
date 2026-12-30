import React from 'react';
import { Mail, MapPin, PhoneCall } from 'lucide-react';
import { QuickSupportForm } from '@/components/forms/QuickSupportForm';

export default function ContactPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
      <div className="lg:col-span-5 space-y-8">
        <div className="space-y-2.5">
          <span className="eyebrow">Support &amp; Trust Desk</span>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink leading-tight">
            Need help with an event booking?
          </h1>
          <p className="text-sm text-muted leading-relaxed">
            Our Indore operations team assists with booking modifications, vendor KYC escalations, and refund disputes.
          </p>
        </div>

        <div className="space-y-4">
          <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-surface border border-border shadow-soft">
            <div className="w-10 h-10 rounded-xl bg-marigold-soft text-marigold flex items-center justify-center shrink-0">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <p className="font-semibold text-sm text-ink">Indore Operations Hub</p>
              <p className="text-muted text-xs mt-0.5 leading-relaxed">
                Vijay Nagar Square, Scheme No. 54, Indore, MP 452010
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-surface border border-border shadow-soft">
            <div className="w-10 h-10 rounded-xl bg-marigold-soft text-marigold-dark flex items-center justify-center shrink-0">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <p className="font-semibold text-sm text-ink">Email Desk</p>
              <p className="text-muted text-xs mt-0.5">support@aayojan.kodetri.com</p>
            </div>
          </div>

          <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-surface border border-border shadow-soft">
            <div className="w-10 h-10 rounded-xl bg-verified-soft text-verified flex items-center justify-center shrink-0">
              <PhoneCall className="w-5 h-5" />
            </div>
            <div>
              <p className="font-semibold text-sm text-ink">Concierge Desk Hours</p>
              <p className="text-muted text-xs mt-0.5">Mon–Sat, 9:30 AM – 8:00 PM IST</p>
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-7">
        <QuickSupportForm />
      </div>
    </div>
  );
}
