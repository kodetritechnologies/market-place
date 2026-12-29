import React from 'react';
import Link from 'next/link';
import { Award, CheckCircle2, Lock } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-14 space-y-12">
      <div className="space-y-4">
        <span className="text-xs font-semibold uppercase tracking-widest text-marigold">About Sarthak</span>
        <h1 className="font-serif text-4xl font-bold text-ink">
          Bringing clarity, contracts, and local accountability to Indian events.
        </h1>
        <p className="text-base text-muted max-w-3xl leading-relaxed">
          Launching in Indore before expanding nationwide, Sarthak unifies marketplace discovery, quotation negotiation, atomic booking protection, and vendor operations in one accountable platform.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-surface border border-border rounded-2xl p-6 space-y-3">
          <Award className="w-7 h-7 text-brand" />
          <h3 className="font-serif text-xl font-semibold">Mandatory KYC Gate</h3>
          <p className="text-sm text-muted">
            Every public vendor undergoes identity, address, bank payout, and authentic work verification before receiving live marketplace visibility.
          </p>
        </div>

        <div className="bg-surface border border-border rounded-2xl p-6 space-y-3">
          <Lock className="w-7 h-7 text-brand" />
          <h3 className="font-serif text-xl font-semibold">Consent-First Privacy</h3>
          <p className="text-sm text-muted">
            Your mobile number and exact venue are masked inside quote requests until you explicitly consent per shortlisted studio.
          </p>
        </div>

        <div className="bg-surface border border-border rounded-2xl p-6 space-y-3">
          <CheckCircle2 className="w-7 h-7 text-brand" />
          <h3 className="font-serif text-xl font-semibold">Verified-Booking Reviews</h3>
          <p className="text-sm text-muted">
            Ratings are accepted solely after event delivery completes, ensuring prospective hosts see authentic execution scores.
          </p>
        </div>
      </div>

      <div className="bg-brand text-white rounded-2xl p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold">Ready to plan or showcase in Indore?</h2>
          <p className="text-sm text-indigo-100 mt-1">Explore vetted vendors or create a vendor business workspace in minutes.</p>
        </div>
        <Link href="/vendors" className="px-5 py-3 rounded-xl bg-marigold text-white font-semibold text-sm shrink-0">
          Browse Indore Vendors
        </Link>
      </div>
    </div>
  );
}
