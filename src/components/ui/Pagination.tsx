'use client';

import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  PaginationMeta,
  getPaginationRange,
  getPaginationSummary,
} from '@/lib/pagination';

export function Pagination({
  pagination,
  onPageChange,
  disabled = false,
  className = '',
}: {
  pagination: PaginationMeta;
  onPageChange: (page: number) => void;
  disabled?: boolean;
  className?: string;
}) {
  if (!pagination || pagination.total_pages <= 1) return null;

  const { page, total_pages } = pagination;
  const tokens = getPaginationRange(page, total_pages, 1);
  const canPrev = page > 1 && !disabled;
  const canNext = page < total_pages && !disabled;

  return (
    <nav
      aria-label="Pagination"
      className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-border/80 ${className}`}
    >
      <p className="text-xs text-muted tabular-nums">
        Showing <span className="font-semibold text-ink">{getPaginationSummary(pagination)}</span>
      </p>

      <div className="flex items-center gap-1.5 flex-wrap">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={!canPrev}
          aria-label="Previous page"
          className="inline-flex items-center gap-1 h-9 px-3 rounded-full border border-border bg-surface text-xs font-semibold text-ink hover:border-marigold hover:text-marigold-dark disabled:opacity-40 disabled:hover:border-border disabled:hover:text-ink transition-colors"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Prev</span>
        </button>

        {tokens.map((token, idx) =>
          token === '...' ? (
            <span
              key={`dots-${idx}`}
              aria-hidden="true"
              className="px-1.5 text-xs text-muted select-none"
            >
              …
            </span>
          ) : (
            <button
              key={token}
              type="button"
              onClick={() => onPageChange(token)}
              disabled={disabled}
              aria-current={token === page ? 'page' : undefined}
              className={`min-w-[36px] h-9 px-2.5 rounded-full text-xs font-semibold tabular-nums transition-colors ${
                token === page
                  ? 'bg-brand text-white'
                  : 'border border-border bg-surface text-ink hover:border-marigold hover:text-marigold-dark'
              }`}
            >
              {token}
            </button>
          )
        )}

        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={!canNext}
          aria-label="Next page"
          className="inline-flex items-center gap-1 h-9 px-3 rounded-full border border-border bg-surface text-xs font-semibold text-ink hover:border-marigold hover:text-marigold-dark disabled:opacity-40 disabled:hover:border-border disabled:hover:text-ink transition-colors"
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </nav>
  );
}
