import { useState } from 'react';

export interface UsePaginationResult {
  readonly page: number;
  readonly goTo: (page: number) => void;
  readonly next: () => void;
  readonly previous: () => void;
}

export const usePagination = (total: number): UsePaginationResult => {
  const [page, setPage] = useState(1);
  const goTo = (next: number) => setPage(Math.min(Math.max(next, 1), total));
  return {
    page,
    goTo,
    next: () => goTo(page + 1),
    previous: () => goTo(page - 1),
  };
};
