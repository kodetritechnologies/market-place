import React from 'react';
import type { Metadata } from 'next';
import { DM_Sans, Fraunces, JetBrains_Mono } from 'next/font/google';
import { SiteChrome } from '@/components/layout/SiteChrome';
import './globals.css';

const sansFont = DM_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
  weight: ['400', '500', '600', '700'],
});

const serifFont = Fraunces({
  subsets: ['latin'],
  variable: '--font-serif',
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
});

const monoFont = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  weight: ['400', '500', '600'],
});

export const metadata: Metadata = {
  title: 'AAYOJAN — Curated Event Vendors & Planning Marketplace',
  description:
    'Discover verified photographers, caterers, decorators, and venues across Indore and India with itemized quotations, atomic slot reservations, and milestone payments.',
  icons: {
    icon: '/images/aayojan-mark.svg',
    apple: '/images/aayojan-mark.svg',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sansFont.variable} ${serifFont.variable} ${monoFont.variable}`}>
      <body className="font-sans antialiased min-h-screen flex flex-col bg-canvas text-ink overflow-x-clip">
        <SiteChrome>{children}</SiteChrome>
      </body>
    </html>
  );
}
