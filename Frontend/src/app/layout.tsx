import React from 'react';
import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, Playfair_Display } from 'next/font/google';
import { AuthProvider } from '@/providers/AuthProvider';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import './globals.css';

const sansFont = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-sans' });
const serifFont = Playfair_Display({ subsets: ['latin'], variable: '--font-serif' });

export const metadata: Metadata = {
  title: 'Sarthak Events | Verified Event Vendors & Planning Ecosystem',
  description:
    'Discover verified photographers, caterers, decorators, and venues across Indore and India with itemized quotations, atomic slot reservations, and milestone payments.',
  icons: {
    icon: '/images/sarthak-mark.jpg',
    apple: '/images/sarthak-mark.jpg',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sansFont.variable} ${serifFont.variable}`}>
      <body className="font-sans antialiased min-h-screen flex flex-col bg-canvas text-ink overflow-x-clip">
        <AuthProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
