import React from 'react';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { AdminAuthProvider } from '@/providers/AdminAuthProvider';
import './globals.css';

const interFont = Inter({ subsets: ['latin'], variable: '--font-sans' });

export const metadata: Metadata = {
  title: 'Sarthak Admin Console | Governance, KYC & Financial Operations',
  description: 'Standalone administrative governance panel for Sarthak Event Ecosystem Platform.',
  icons: {
    icon: '/admin/images/sarthak-mark.jpg',
    apple: '/admin/images/sarthak-mark.jpg',
  },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={interFont.variable}>
      <body className="font-sans antialiased bg-canvas text-ink">
        <AdminAuthProvider>{children}</AdminAuthProvider>
      </body>
    </html>
  );
}
