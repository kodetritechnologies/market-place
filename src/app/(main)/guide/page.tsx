'use client';

import React, { useEffect, useState } from 'react';
import { BookOpen } from 'lucide-react';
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
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-10">
      <div className="space-y-2 border-b border-border pb-6">
        <span className="eyebrow">AAYOJAN Editorial</span>
        <h1 className="font-serif text-3xl sm:text-5xl font-bold text-ink">Indore Planning Guides &amp; Playbooks</h1>
        <p className="text-sm sm:text-base text-muted">
          Practical editorial guides clearly separated from paid vendor discovery.
        </p>
      </div>

      {loading ? (
        <div className="space-y-4 animate-pulse">
          <div className="h-40 bg-sand rounded-2xl" />
          <div className="h-40 bg-sand rounded-2xl" />
        </div>
      ) : (
        <div className="space-y-6">
          {articles.map((art) => (
            <article
              key={art._id}
              className="bg-surface border border-border rounded-2xl p-6 sm:p-8 space-y-4 shadow-soft hover:border-brand/25 transition-colors"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-marigold-soft text-marigold-dark font-semibold uppercase tracking-wide text-[11px]">
                  <BookOpen className="w-3.5 h-3.5" />
                  {art.category}
                </span>
                <span className="text-muted">{formatDateIN(art.published_at || art.updated_at)}</span>
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-ink leading-snug">{art.title}</h2>
              <p className="text-sm font-medium text-muted leading-relaxed">{art.summary}</p>
              <div className="text-sm text-ink/90 whitespace-pre-line leading-relaxed pt-4 border-t border-border/70">
                {art.body}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
