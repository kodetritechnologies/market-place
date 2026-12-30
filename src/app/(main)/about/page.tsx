import React from 'react';
import Link from 'next/link';
import { ArrowRight, Award, CheckCircle2, Lock } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-14">
      <div className="space-y-4 max-w-3xl">
        <span className="eyebrow">About AAYOJAN</span>
        <h1 className="font-serif text-3xl sm:text-5xl font-bold text-ink leading-[1.1]">
          Bringing clarity, contracts, and local accountability to Indian events.
        </h1>
        <p className="text-base sm:text-lg text-muted leading-relaxed">
          Launching in Indore before expanding nationwide, AAYOJAN unifies marketplace discovery, quotation negotiation, atomic booking protection, and vendor operations in one accountable platform.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-surface border border-border rounded-2xl p-7 space-y-3 shadow-soft">
          <div className="w-11 h-11 rounded-xl bg-marigold-soft text-marigold flex items-center justify-center">
            <Award className="w-5 h-5" />
          </div>
          <h3 className="font-serif text-xl font-bold text-ink">Mandatory KYC Gate</h3>
          <p className="text-sm text-muted leading-relaxed">
            Every public vendor undergoes identity, address, bank payout, and authentic work verification before receiving live marketplace visibility.
          </p>
        </div>

        <div className="bg-surface border border-border rounded-2xl p-7 space-y-3 shadow-soft">
          <div className="w-11 h-11 rounded-xl bg-marigold-soft text-marigold-dark flex items-center justify-center">
            <Lock className="w-5 h-5" />
          </div>
          <h3 className="font-serif text-xl font-bold text-ink">Consent-First Privacy</h3>
          <p className="text-sm text-muted leading-relaxed">
            Your mobile number and exact venue are masked inside quote requests until you explicitly consent per shortlisted studio.
          </p>
        </div>

        <div className="bg-surface border border-border rounded-2xl p-7 space-y-3 shadow-soft">
          <div className="w-11 h-11 rounded-xl bg-verified-soft text-verified flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <h3 className="font-serif text-xl font-bold text-ink">Verified-Booking Reviews</h3>
          <p className="text-sm text-muted leading-relaxed">
            Ratings are accepted solely after event delivery completes, ensuring prospective hosts see authentic execution scores.
          </p>
        </div>
      </div>

      <div className="bg-brand-dark text-white rounded-3xl p-8 sm:p-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 shadow-soft">
        <div className="space-y-1.5">
          <h2 className="font-serif text-2xl sm:text-3xl font-bold">Ready to plan or showcase in Indore?</h2>
          <p className="text-sm text-stone-300">Explore vetted vendors or create a vendor business workspace in minutes.</p>
        </div>
        <Link
          href="/vendors"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-marigold hover:bg-amber-600 text-white font-semibold text-sm shrink-0 transition-colors"
        >
          Browse Vendors
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
