import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Search, Plus, Edit, Trash2, Package } from 'lucide-react';
import { Link } from 'react-router-dom';
import { DataTable } from '@/components/common/Table/DataTable';
import { Input } from '@/components/common/Input/Input';
import { Select } from '@/components/common/Select/Select';
import { Badge } from '@/components/common/Badge/Badge';
import { ConfirmModal } from '@/components/common/Modal/ConfirmModal';
import { Button } from '@/components/common/Button/Button';
import { productsApi } from '@/api/products.api';
import { QUERY_KEYS } from '@/constants/queryKeys';
import { usePagination } from '@/hooks/usePagination';
import { useDebounce } from '@/hooks/useDebounce';
import { formatCurrency } from '@/utils/format.utils';
import { buildRoute, ROUTES } from '@/constants/routes';
import { notify } from '@/components/common/Toast/toast';
import type { Product } from '@/types';
import type { Column } from '@/helpers/table.helper';

export const ProductsList = () => {
  const queryClient = useQueryClient();
  const { pagination, setPage, setLimit } = usePagination();
  const [search, setSearch] = useState('');
  const [stockFilter, setStockFilter] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [deleteModal, setDeleteModal] = useState<{ open: boolean; product?: Product }>({ open: false });

  const debouncedSearch = useDebounce(search);

  const params = {
    page: pagination.page,
    limit: pagination.limit,
    search: debouncedSearch || undefined,
    inStock: stockFilter === 'in' ? true : stockFilter === 'out' ? false : undefined,
    sort: 'createdAt',
    order: 'desc',
  };

  const { data, isLoading } = useQuery({
    queryKey: QUERY_KEYS.PRODUCTS.LIST(params),
    queryFn: () => productsApi.getAll(params),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => productsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.PRODUCTS.ALL });
      notify.success('Product deleted');
      setDeleteModal({ open: false });
    },
  });

  const columns: Column<Product>[] = [
    {
      key: 'name',
      label: 'Product',
      render: (_, row) => (
        <div className="flex items-center gap-3">
          {row.images?.[0] ? (
            <img src={row.images[0]} alt={row.name} className="w-10 h-10 rounded-lg object-cover bg-gray-100 flex-shrink-0" />
          ) : (
            <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
              <Package size={16} className="text-gray-400" />
            </div>
          )}
          <div>
            <p className="font-medium text-gray-900 max-w-xs truncate">{row.name}</p>
            <p className="text-xs text-gray-500">{row.material} · {row.weight}g</p>
          </div>
        </div>
      ),
    },
    {
      key: 'price',
      label: 'Price',
      sortable: true,
      render: (_, row) => (
        <div>
          <p className="font-semibold text-gray-900">{formatCurrency(row.price)}</p>
          {row.discountPrice && (
            <p className="text-xs text-green-600">{formatCurrency(row.discountPrice)}</p>
          )}
        </div>
      ),
    },
    {
      key: 'stock',
      label: 'Stock',
      sortable: true,
      render: (v) => {
        const stock = Number(v);
        return (
          <Badge variant={stock > 10 ? 'success' : stock > 0 ? 'warning' : 'danger'}>
            {stock === 0 ? 'Out of stock' : `${stock} units`}
          </Badge>
        );
      },
    },
    {
      key: 'ratings',
      label: 'Rating',
      render: (v) => {
        const r = v as Product['ratings'];
        return <span className="text-sm text-gray-600">⭐ {r?.average?.toFixed(1) ?? '—'} ({r?.count ?? 0})</span>;
      },
    },
    {
      key: 'isActive',
      label: 'Status',
      render: (v) => <Badge variant={v ? 'success' : 'neutral'}>{v ? 'Active' : 'Draft'}</Badge>,
    },
    {
      key: '_id',
      label: 'Actions',
      align: 'right',
      render: (_, row) => (
        <div className="flex items-center justify-end gap-1">
          <Link
            to={buildRoute.productEdit(row._id)}
            className="p-1.5 rounded text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
            title="Edit"
          >
            <Edit size={16} />
          </Link>
          <button
            onClick={() => setDeleteModal({ open: true, product: row })}
            className="p-1.5 rounded text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
            title="Delete"
          >
            <Trash2 size={16} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="card p-4 flex flex-wrap items-center gap-4">
        <div className="flex-1 min-w-48">
          <Input
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            leftIcon={<Search size={16} />}
          />
        </div>
        <Select
          options={[
            { value: '', label: 'All Stock' },
            { value: 'in', label: 'In Stock' },
            { value: 'out', label: 'Out of Stock' },
          ]}
          value={stockFilter}
          onChange={(e) => setStockFilter(e.target.value)}
          className="w-36"
        />
        {selectedIds.length > 0 && (
          <Button variant="danger" size="sm">
            Delete ({selectedIds.length})
          </Button>
        )}
        <Link to={ROUTES.PRODUCTS.CREATE} className="btn-primary ml-auto">
          <Plus size={16} />
          Add Product
        </Link>
      </div>

      <DataTable
        columns={columns}
        data={data?.data ?? []}
        loading={isLoading}
        selectable
        selectedIds={selectedIds}
        onSelectionChange={setSelectedIds}
        pagination={
          data?.pagination
            ? {
                page: data.pagination.page,
                totalPages: data.pagination.totalPages,
                total: data.pagination.total,
                limit: data.pagination.limit,
                onPageChange: setPage,
                onLimitChange: setLimit,
              }
            : undefined
        }
      />

      <ConfirmModal
        open={deleteModal.open}
        onClose={() => setDeleteModal({ open: false })}
        onConfirm={() => deleteModal.product && deleteMutation.mutate(deleteModal.product._id)}
        title="Delete Product"
        message={`Delete "${deleteModal.product?.name}"? This action cannot be undone.`}
        confirmLabel="Delete"
        loading={deleteMutation.isPending}
      />
    </div>
  );
};
