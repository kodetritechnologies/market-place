import React from 'react';
import { Mail, MapPin, PhoneCall } from 'lucide-react';
import { QuickSupportForm } from '@/components/forms/QuickSupportForm';

export default function ContactPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10">
      <div className="lg:col-span-5 space-y-6">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-marigold">Support &amp; Trust Desk</span>
          <h1 className="font-serif text-3xl font-bold text-ink mt-2">Need help with an event booking?</h1>
          <p className="text-sm text-muted mt-2">
            Our Indore operations team assists with booking modifications, vendor KYC escalations, and refund disputes.
          </p>
        </div>

        <div className="space-y-4 text-sm text-ink">
          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 text-brand mt-0.5" />
            <div>
              <p className="font-semibold">Indore Operations Hub</p>
              <p className="text-muted text-xs">Vijay Nagar Square, Scheme No. 54, Indore, MP 452010</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Mail className="w-5 h-5 text-brand mt-0.5" />
            <div>
              <p className="font-semibold">Email Desk</p>
              <p className="text-muted text-xs">support@sarthakevents.in</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <PhoneCall className="w-5 h-5 text-brand mt-0.5" />
            <div>
              <p className="font-semibold">Concierge Desk Hours</p>
              <p className="text-muted text-xs">Mon–Sat, 9:30 AM – 8:00 PM IST</p>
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
