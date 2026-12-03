import { useState, useCallback } from 'react';
import { type SortState, toggleSort } from '@/helpers/table.helper';

export const useTableSort = (initialKey = 'createdAt', initialDirection: 'asc' | 'desc' = 'desc') => {
  const [sort, setSort] = useState<SortState>({ key: initialKey, direction: initialDirection });

  const handleSort = useCallback((key: string) => {
    setSort((prev) => toggleSort(prev, key));
  }, []);

  return { sort, handleSort };
};
