'use client';

import React from 'react';

export default function ErrorBoundary({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
      <h2 className="font-serif text-2xl font-bold text-ink">Something went wrong</h2>
      <p className="text-sm text-muted">{error.message || 'An unexpected interface error occurred.'}</p>
      <button
        type="button"
        onClick={reset}
        className="px-5 py-2.5 rounded-xl bg-brand text-white text-sm font-semibold hover:bg-brand-light"
      >
        Try Again
      </button>
    </div>
  );
}
