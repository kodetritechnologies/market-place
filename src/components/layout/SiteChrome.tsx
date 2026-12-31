'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { AuthProvider } from '@/providers/AuthProvider';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith('/admin');

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <AuthProvider>
      <Navbar />
      <main className="flex-1">
        <div key={pathname} className="page-enter">
          {children}
        </div>
      </main>
      <Footer />
    </AuthProvider>
  );
}
