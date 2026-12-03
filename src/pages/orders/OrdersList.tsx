import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';
import { DataTable } from '@/components/common/Table/DataTable';
import { Input } from '@/components/common/Input/Input';
import { Select } from '@/components/common/Select/Select';
import { OrderStatusBadge, PaymentStatusBadge } from '@/components/common/Badge/Badge';
import { ordersApi } from '@/api/orders.api';
import { QUERY_KEYS } from '@/constants/queryKeys';
import { usePagination } from '@/hooks/usePagination';
import { useDebounce } from '@/hooks/useDebounce';
import { formatCurrency, formatDate } from '@/utils/format.utils';
import { buildRoute } from '@/constants/routes';
import type { Order } from '@/types';
import type { Column } from '@/helpers/table.helper';

export const OrdersList = () => {
  const { pagination, setPage, setLimit } = usePagination();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [paymentFilter, setPaymentFilter] = useState('');

  const debouncedSearch = useDebounce(search);

  const params = {
    page: pagination.page,
    limit: pagination.limit,
    search: debouncedSearch || undefined,
    orderStatus: statusFilter || undefined,
    paymentStatus: paymentFilter || undefined,
    sort: 'createdAt',
    order: 'desc',
  };

  const { data, isLoading } = useQuery({
    queryKey: QUERY_KEYS.ORDERS.LIST(params),
    queryFn: () => ordersApi.getAll(params),
  });

  const columns: Column<Order>[] = [
    {
      key: 'orderNumber',
      label: 'Order',
      render: (v, row) => (
        <div>
          <p className="font-semibold text-gray-900 font-mono text-sm">{String(v)}</p>
          <p className="text-xs text-gray-500">{row.user?.name}</p>
        </div>
      ),
    },
    {
      key: 'items',
      label: 'Items',
      render: (v) => <span className="text-gray-600">{(v as Order['items']).length} item(s)</span>,
    },
    {
      key: 'amounts',
      label: 'Total',
      sortable: true,
      render: (v) => (
        <span className="font-semibold text-gray-900">
          {formatCurrency((v as Order['amounts']).total)}
        </span>
      ),
    },
    {
      key: 'paymentStatus',
      label: 'Payment',
      render: (v) => <PaymentStatusBadge status={v as Order['paymentStatus']} />,
    },
    {
      key: 'orderStatus',
      label: 'Status',
      render: (v) => <OrderStatusBadge status={v as Order['orderStatus']} />,
    },
    {
      key: 'createdAt',
      label: 'Date',
      sortable: true,
      render: (v) => <span className="text-gray-500 text-sm">{formatDate(String(v))}</span>,
    },
    {
      key: '_id',
      label: '',
      align: 'right',
      render: (_, row) => (
        <Link
          to={buildRoute.orderDetail(row._id)}
          className="p-1.5 rounded text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors inline-flex"
        >
          <Eye size={16} />
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="card p-4 flex flex-wrap items-center gap-4">
        <div className="flex-1 min-w-48">
          <Input
            placeholder="Search by order number, customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            leftIcon={<Search size={16} />}
          />
        </div>
        <Select
          options={[
            { value: '', label: 'All Status' },
            { value: 'pending', label: 'Pending' },
            { value: 'confirmed', label: 'Confirmed' },
            { value: 'processing', label: 'Processing' },
            { value: 'shipped', label: 'Shipped' },
            { value: 'delivered', label: 'Delivered' },
            { value: 'cancelled', label: 'Cancelled' },
            { value: 'returned', label: 'Returned' },
          ]}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-40"
        />
        <Select
          options={[
            { value: '', label: 'All Payments' },
            { value: 'pending', label: 'Pending' },
            { value: 'paid', label: 'Paid' },
            { value: 'failed', label: 'Failed' },
            { value: 'refunded', label: 'Refunded' },
          ]}
          value={paymentFilter}
          onChange={(e) => setPaymentFilter(e.target.value)}
          className="w-40"
        />
      </div>

      <DataTable
        columns={columns}
        data={data?.data ?? []}
        loading={isLoading}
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
    </div>
  );
};
