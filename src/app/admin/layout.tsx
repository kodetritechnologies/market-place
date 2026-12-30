import React from 'react';
import type { Metadata } from 'next';
import { AdminAuthProvider } from '@/providers/AdminAuthProvider';

export const metadata: Metadata = {
  title: 'AAYOJAN Admin Console | Governance, KYC & Financial Operations',
  description: 'Administrative governance console for the AAYOJAN curated event marketplace.',
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="admin-theme min-h-screen bg-canvas text-ink">
      <AdminAuthProvider>{children}</AdminAuthProvider>
    </div>
  );
}
