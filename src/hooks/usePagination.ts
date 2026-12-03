import { useState, useCallback } from 'react';

export interface PaginationState {
  page: number;
  limit: number;
}

export const usePagination = (initialLimit = 20) => {
  const [pagination, setPagination] = useState<PaginationState>({
    page: 1,
    limit: initialLimit,
  });

  const setPage = useCallback((page: number) => {
    setPagination((prev) => ({ ...prev, page }));
  }, []);

  const setLimit = useCallback((limit: number) => {
    setPagination({ page: 1, limit });
  }, []);

  const reset = useCallback(() => {
    setPagination({ page: 1, limit: initialLimit });
  }, [initialLimit]);

  return { pagination, setPage, setLimit, reset };
};
