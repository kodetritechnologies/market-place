export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
}

export type PaginationToken = number | '...';

export const DEFAULT_PAGE_SIZE = 12;

export function createInitialPagination(limit = DEFAULT_PAGE_SIZE): PaginationMeta {
  return {
    page: 1,
    limit,
    total: 0,
    total_pages: 1,
  };
}

export function normalizePagination(
  raw?: Partial<PaginationMeta> | null,
  fallbackLimit = DEFAULT_PAGE_SIZE
): PaginationMeta {
  const limit = Math.max(1, Number(raw?.limit) || fallbackLimit);
  const total = Math.max(0, Number(raw?.total) || 0);
  const total_pages = Math.max(1, Number(raw?.total_pages) || Math.ceil(total / limit) || 1);
  const page = Math.min(total_pages, Math.max(1, Number(raw?.page) || 1));
  return { page, limit, total, total_pages };
}

export function buildPaginationParams(page: number, limit = DEFAULT_PAGE_SIZE) {
  return {
    page: Math.max(1, Math.floor(page) || 1),
    limit: Math.min(100, Math.max(1, Math.floor(limit) || DEFAULT_PAGE_SIZE)),
  };
}

export function getPaginationSummary(meta: PaginationMeta): string {
  if (meta.total === 0) return '0 results';
  const start = (meta.page - 1) * meta.limit + 1;
  const end = Math.min(meta.total, meta.page * meta.limit);
  return `${start}–${end} of ${meta.total}`;
}

export function getPaginationRange(
  currentPage: number,
  totalPages: number,
  siblingCount = 1
): PaginationToken[] {
  if (totalPages <= 1) return [1];
  const totalSlots = siblingCount * 2 + 5;
  if (totalPages <= totalSlots) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const leftSibling = Math.max(currentPage - siblingCount, 1);
  const rightSibling = Math.min(currentPage + siblingCount, totalPages);
  const showLeftDots = leftSibling > 2;
  const showRightDots = rightSibling < totalPages - 1;

  const tokens: PaginationToken[] = [1];

  if (showLeftDots) {
    tokens.push('...');
  } else {
    for (let p = 2; p < leftSibling; p += 1) tokens.push(p);
  }

  for (let p = Math.max(2, leftSibling); p <= Math.min(totalPages - 1, rightSibling); p += 1) {
    tokens.push(p);
  }

  if (showRightDots) {
    tokens.push('...');
  } else {
    for (let p = rightSibling + 1; p < totalPages; p += 1) tokens.push(p);
  }

  tokens.push(totalPages);
  return tokens;
}
