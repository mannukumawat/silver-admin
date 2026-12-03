import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Search, UserPlus, MoreVertical, Eye, Ban, CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { DataTable } from '@/components/common/Table/DataTable';
import { Input } from '@/components/common/Input/Input';
import { Select } from '@/components/common/Select/Select';
import { Badge } from '@/components/common/Badge/Badge';
import { ConfirmModal } from '@/components/common/Modal/ConfirmModal';
import { usersApi } from '@/api/users.api';
import { QUERY_KEYS } from '@/constants/queryKeys';
import { usePagination } from '@/hooks/usePagination';
import { useDebounce } from '@/hooks/useDebounce';
import { formatDate } from '@/utils/format.utils';
import { buildRoute } from '@/constants/routes';
import { notify } from '@/components/common/Toast/toast';
import type { User } from '@/types';
import type { Column } from '@/helpers/table.helper';

export const UsersList = () => {
  const queryClient = useQueryClient();
  const { pagination, setPage, setLimit } = usePagination();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [confirmModal, setConfirmModal] = useState<{ open: boolean; user?: User; action?: 'toggle' }>({ open: false });

  const debouncedSearch = useDebounce(search);

  const params = {
    page: pagination.page,
    limit: pagination.limit,
    search: debouncedSearch || undefined,
    role: roleFilter || undefined,
    isActive: statusFilter !== '' ? statusFilter === 'active' : undefined,
    sort: 'createdAt',
    order: 'desc',
  };

  const { data, isLoading } = useQuery({
    queryKey: QUERY_KEYS.USERS.LIST(params),
    queryFn: () => usersApi.getAll(params),
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      usersApi.toggleStatus(id, isActive),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.USERS.ALL });
      notify.success('User status updated');
      setConfirmModal({ open: false });
    },
  });

  const columns: Column<User>[] = [
    {
      key: 'name',
      label: 'User',
      render: (_, row) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-semibold text-xs flex-shrink-0">
            {row.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="font-medium text-gray-900">{row.name}</p>
            <p className="text-xs text-gray-500">{row.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'phone',
      label: 'Phone',
      render: (v) => <span className="text-gray-600">{String(v || '—')}</span>,
    },
    {
      key: 'role',
      label: 'Role',
      render: (v) => (
        <Badge variant={v === 'admin' || v === 'super_admin' ? 'primary' : 'neutral'}>
          {String(v).replace('_', ' ')}
        </Badge>
      ),
    },
    {
      key: 'isActive',
      label: 'Status',
      render: (v) => (
        <Badge variant={v ? 'success' : 'danger'} dot>
          {v ? 'Active' : 'Inactive'}
        </Badge>
      ),
    },
    {
      key: 'createdAt',
      label: 'Joined',
      sortable: true,
      render: (v) => <span className="text-gray-500">{formatDate(String(v))}</span>,
    },
    {
      key: '_id',
      label: 'Actions',
      align: 'right',
      render: (_, row) => (
        <div className="flex items-center justify-end gap-1">
          <Link
            to={buildRoute.userDetail(row._id)}
            className="p-1.5 rounded text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
            title="View"
          >
            <Eye size={16} />
          </Link>
          <button
            onClick={() => setConfirmModal({ open: true, user: row, action: 'toggle' })}
            className={`p-1.5 rounded transition-colors ${
              row.isActive
                ? 'text-gray-400 hover:text-red-600 hover:bg-red-50'
                : 'text-gray-400 hover:text-green-600 hover:bg-green-50'
            }`}
            title={row.isActive ? 'Deactivate' : 'Activate'}
          >
            {row.isActive ? <Ban size={16} /> : <CheckCircle size={16} />}
          </button>
          <button className="p-1.5 rounded text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors">
            <MoreVertical size={16} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="card p-4 flex flex-wrap items-center gap-4">
        <div className="flex-1 min-w-48">
          <Input
            placeholder="Search by name, email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            leftIcon={<Search size={16} />}
          />
        </div>
        <Select
          options={[
            { value: '', label: 'All Roles' },
            { value: 'customer', label: 'Customer' },
            { value: 'admin', label: 'Admin' },
            { value: 'manager', label: 'Manager' },
          ]}
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="w-40"
        />
        <Select
          options={[
            { value: '', label: 'All Status' },
            { value: 'active', label: 'Active' },
            { value: 'inactive', label: 'Inactive' },
          ]}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-36"
        />
        <button className="btn-primary ml-auto">
          <UserPlus size={16} />
          Add User
        </button>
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

      <ConfirmModal
        open={confirmModal.open}
        onClose={() => setConfirmModal({ open: false })}
        onConfirm={() => {
          if (confirmModal.user) {
            toggleMutation.mutate({ id: confirmModal.user._id, isActive: !confirmModal.user.isActive });
          }
        }}
        title={confirmModal.user?.isActive ? 'Deactivate User' : 'Activate User'}
        message={`Are you sure you want to ${confirmModal.user?.isActive ? 'deactivate' : 'activate'} ${confirmModal.user?.name}?`}
        confirmLabel={confirmModal.user?.isActive ? 'Deactivate' : 'Activate'}
        variant={confirmModal.user?.isActive ? 'danger' : 'warning'}
        loading={toggleMutation.isPending}
      />
    </div>
  );
};
