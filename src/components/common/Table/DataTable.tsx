import { useState } from 'react';
import { ChevronUp, ChevronDown, ChevronsUpDown } from 'lucide-react';
import { clsx } from 'clsx';
import { Spinner } from '../Spinner/Spinner';
import { EmptyState } from '../EmptyState/EmptyState';
import { TablePagination } from './TablePagination';
import { type Column, toggleSort, type SortState } from '@/helpers/table.helper';

interface DataTableProps<T extends { _id: string }> {
  columns: Column<T>[];
  data: T[];
  loading?: boolean;
  selectable?: boolean;
  selectedIds?: string[];
  onSelectionChange?: (ids: string[]) => void;
  pagination?: {
    page: number;
    totalPages: number;
    total: number;
    limit: number;
    onPageChange: (page: number) => void;
    onLimitChange?: (limit: number) => void;
  };
  serverSort?: boolean;
  onSortChange?: (sort: SortState) => void;
  emptyMessage?: string;
}

export const DataTable = <T extends { _id: string }>({
  columns,
  data,
  loading,
  selectable,
  selectedIds = [],
  onSelectionChange,
  pagination,
  onSortChange,
  emptyMessage = 'No records found',
}: DataTableProps<T>) => {
  const [sort, setSort] = useState<SortState>({ key: 'createdAt', direction: 'desc' });

  const handleSort = (key: string) => {
    const newSort = toggleSort(sort, key);
    setSort(newSort);
    onSortChange?.(newSort);
  };

  const toggleAll = () => {
    if (!onSelectionChange) return;
    if (selectedIds.length === data.length) {
      onSelectionChange([]);
    } else {
      onSelectionChange(data.map((r) => r._id));
    }
  };

  const toggleRow = (id: string) => {
    if (!onSelectionChange) return;
    if (selectedIds.includes(id)) {
      onSelectionChange(selectedIds.filter((s) => s !== id));
    } else {
      onSelectionChange([...selectedIds, id]);
    }
  };

  const getSortIcon = (key: string) => {
    if (sort.key !== key) return <ChevronsUpDown size={14} className="text-gray-400" />;
    return sort.direction === 'asc' ? (
      <ChevronUp size={14} className="text-primary-600" />
    ) : (
      <ChevronDown size={14} className="text-primary-600" />
    );
  };

  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              {selectable && (
                <th className="w-12 px-4 py-3">
                  <input
                    type="checkbox"
                    checked={data.length > 0 && selectedIds.length === data.length}
                    onChange={toggleAll}
                    className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                  />
                </th>
              )}
              {columns.map((col) => (
                <th
                  key={String(col.key)}
                  className={clsx(
                    'px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider',
                    col.sortable && 'cursor-pointer hover:bg-gray-100 select-none',
                    col.width && `w-${col.width}`,
                    col.align === 'right' && 'text-right',
                    col.align === 'center' && 'text-center',
                  )}
                  onClick={col.sortable ? () => handleSort(String(col.key)) : undefined}
                >
                  <div className={clsx('flex items-center gap-1', col.align === 'right' && 'justify-end')}>
                    {col.label}
                    {col.sortable && getSortIcon(String(col.key))}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-100">
            {loading ? (
              <tr>
                <td colSpan={columns.length + (selectable ? 1 : 0)} className="py-16">
                  <div className="flex justify-center">
                    <Spinner size="lg" className="text-primary-600" />
                  </div>
                </td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={columns.length + (selectable ? 1 : 0)} className="py-16">
                  <EmptyState message={emptyMessage} />
                </td>
              </tr>
            ) : (
              data.map((row) => (
                <tr
                  key={row._id}
                  className={clsx(
                    'hover:bg-gray-50 transition-colors',
                    selectedIds.includes(row._id) && 'bg-primary-50',
                  )}
                >
                  {selectable && (
                    <td className="w-12 px-4 py-4">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(row._id)}
                        onChange={() => toggleRow(row._id)}
                        className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                      />
                    </td>
                  )}
                  {columns.map((col) => (
                    <td
                      key={String(col.key)}
                      className={clsx(
                        'px-6 py-4 text-sm text-gray-900',
                        col.align === 'right' && 'text-right',
                        col.align === 'center' && 'text-center',
                      )}
                    >
                      {col.render
                        ? col.render((row as Record<string, unknown>)[String(col.key)], row)
                        : String((row as Record<string, unknown>)[String(col.key)] ?? '—')}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {pagination && !loading && data.length > 0 && (
        <TablePagination {...pagination} />
      )}
    </div>
  );
};
