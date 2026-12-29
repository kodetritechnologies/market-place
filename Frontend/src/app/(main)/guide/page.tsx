'use client';

import React, { useEffect, useState } from 'react';
import { marketplaceService } from '@/services/marketplace.service';
import { formatDateIN } from '@/lib/format';

export default function GuidePage() {
  const [articles, setArticles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    marketplaceService
      .getCms()
      .then((res) => setArticles(res ?? []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div>
        <span className="text-xs font-semibold uppercase tracking-widest text-marigold">Sarthak Editorial</span>
        <h1 className="font-serif text-4xl font-bold text-ink mt-1">Indore Planning Guides &amp; Playbooks</h1>
        <p className="text-sm text-muted mt-1">Editorial guides clearly separated from paid vendor discovery</p>
      </div>

      {loading ? (
        <div className="space-y-4 animate-pulse">
          <div className="h-36 bg-sand rounded-2xl" />
          <div className="h-36 bg-sand rounded-2xl" />
        </div>
      ) : (
        <div className="space-y-6">
          {articles.map((art) => (
            <article key={art._id} className="bg-surface border border-border rounded-2xl p-6 space-y-3">
              <div className="flex items-center justify-between gap-2 text-xs text-muted">
                <span className="uppercase font-semibold text-brand">{art.category}</span>
                <span>{formatDateIN(art.published_at || art.updated_at)}</span>
              </div>
              <h2 className="font-serif text-2xl font-bold text-ink">{art.title}</h2>
              <p className="text-sm font-medium text-muted">{art.summary}</p>
              <p className="text-sm text-ink/90 whitespace-pre-line leading-relaxed pt-2 border-t border-border/60">
                {art.body}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
