import React from 'react';
import Link from 'next/link';

export function Footer() {
  return (
    <footer className="bg-[#090416] text-slate-300 border-t border-purple-500/20 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <img src="/images/sarthak-logo.png" alt="Sarthak Events" className="h-11 w-auto block" />
          <p className="mt-4 text-sm text-slate-400">
            Verified vendor discovery, itemized quotation negotiation, transactional booking protection, and vendor SaaS built first for Indore.
          </p>
        </div>

        <div>
          <h4 className="text-xs uppercase tracking-wider font-semibold text-white">Marketplace</h4>
          <ul className="mt-3 space-y-2 text-sm text-slate-400">
            <li><Link href="/vendors" className="hover:text-white transition-colors">Browse Indore Vendors</Link></li>
            <li><Link href="/categories" className="hover:text-white transition-colors">All Categories</Link></li>
            <li><Link href="/guide" className="hover:text-white transition-colors">Event Planning Guides</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs uppercase tracking-wider font-semibold text-white">Workspaces</h4>
          <ul className="mt-3 space-y-2 text-sm text-slate-400">
            <li><Link href="/dashboard" className="hover:text-white transition-colors">Customer Event Planner</Link></li>
            <li><Link href="/vendor" className="hover:text-white transition-colors">Vendor Business SaaS</Link></li>
            <li><Link href="/register" className="hover:text-white transition-colors">List Your Business</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs uppercase tracking-wider font-semibold text-white">Trust &amp; Support</h4>
          <ul className="mt-3 space-y-2 text-sm text-slate-400">
            <li><Link href="/about" className="hover:text-white transition-colors">Verification Standards</Link></li>
            <li><Link href="/contact" className="hover:text-white transition-colors">Help &amp; Support Desk</Link></li>
            <li><a href={process.env.NEXT_PUBLIC_ADMIN_URL || '/admin'} className="hover:text-white transition-colors">Platform Admin Console</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-purple-500/15 py-5 text-center text-xs text-slate-500">
        &copy; {new Date().getFullYear()} Sarthak Event Ecosystem Platform · Prices shown in INR
      </div>
    </footer>
  );
}
