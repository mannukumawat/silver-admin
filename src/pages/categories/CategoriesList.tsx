import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Edit, Trash2, Tag } from 'lucide-react';
import { DataTable } from '@/components/common/Table/DataTable';
import { Input } from '@/components/common/Input/Input';
import { Button } from '@/components/common/Button/Button';
import { Modal } from '@/components/common/Modal/Modal';
import { ConfirmModal } from '@/components/common/Modal/ConfirmModal';
import { Badge } from '@/components/common/Badge/Badge';
import { categoriesApi } from '@/api/categories.api';
import { QUERY_KEYS } from '@/constants/queryKeys';
import { categorySchema, type CategoryInput } from '@/utils/validators';
import { formatDate } from '@/utils/format.utils';
import { notify } from '@/components/common/Toast/toast';
import type { Category } from '@/types';
import type { Column } from '@/helpers/table.helper';

export const CategoriesList = () => {
  const queryClient = useQueryClient();
  const [formModal, setFormModal] = useState<{ open: boolean; category?: Category }>({ open: false });
  const [deleteModal, setDeleteModal] = useState<{ open: boolean; category?: Category }>({ open: false });

  const { data, isLoading } = useQuery({
    queryKey: QUERY_KEYS.CATEGORIES.LIST(),
    queryFn: () => categoriesApi.getAll({ limit: 100 }),
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CategoryInput>({ resolver: zodResolver(categorySchema) });

  const createMutation = useMutation({
    mutationFn: (data: CategoryInput) =>
      formModal.category
        ? categoriesApi.update(formModal.category._id, data)
        : categoriesApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CATEGORIES.ALL });
      notify.success(formModal.category ? 'Category updated' : 'Category created');
      setFormModal({ open: false });
      reset();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => categoriesApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CATEGORIES.ALL });
      notify.success('Category deleted');
      setDeleteModal({ open: false });
    },
  });

  const openEdit = (category: Category) => {
    setFormModal({ open: true, category });
    reset({ name: category.name });
  };

  const columns: Column<Category>[] = [
    {
      key: 'name',
      label: 'Category',
      render: (_, row) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary-100 flex items-center justify-center">
            <Tag size={14} className="text-primary-600" />
          </div>
          <div>
            <p className="font-medium text-gray-900">{row.name}</p>
            <p className="text-xs text-gray-400 font-mono">{row.slug}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'parent',
      label: 'Parent',
      render: (v) => v ? <Badge variant="neutral">{typeof v === 'object' ? (v as Category).name : String(v)}</Badge> : <span className="text-gray-400">—</span>,
    },
    {
      key: 'isActive',
      label: 'Status',
      render: (v) => <Badge variant={v ? 'success' : 'neutral'}>{v ? 'Active' : 'Inactive'}</Badge>,
    },
    {
      key: 'createdAt',
      label: 'Created',
      sortable: true,
      render: (v) => <span className="text-gray-500 text-sm">{formatDate(String(v))}</span>,
    },
    {
      key: '_id',
      label: 'Actions',
      align: 'right',
      render: (_, row) => (
        <div className="flex justify-end gap-1">
          <button
            onClick={() => openEdit(row)}
            className="p-1.5 rounded text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
          >
            <Edit size={16} />
          </button>
          <button
            onClick={() => setDeleteModal({ open: true, category: row })}
            className="p-1.5 rounded text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
          >
            <Trash2 size={16} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button leftIcon={<Plus size={16} />} onClick={() => { reset(); setFormModal({ open: true }); }}>
          Add Category
        </Button>
      </div>

      <DataTable columns={columns} data={data?.data ?? []} loading={isLoading} />

      <Modal
        open={formModal.open}
        onClose={() => setFormModal({ open: false })}
        title={formModal.category ? 'Edit Category' : 'Add Category'}
        size="sm"
      >
        <form onSubmit={handleSubmit((d) => createMutation.mutate(d))} className="space-y-4">
          <Input
            label="Category Name"
            placeholder="e.g. Rings"
            required
            error={errors.name?.message}
            {...register('name')}
          />
          <div className="flex justify-end gap-3">
            <Button variant="secondary" type="button" onClick={() => setFormModal({ open: false })}>
              Cancel
            </Button>
            <Button type="submit" loading={isSubmitting || createMutation.isPending}>
              {formModal.category ? 'Save' : 'Create'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={deleteModal.open}
        onClose={() => setDeleteModal({ open: false })}
        onConfirm={() => deleteModal.category && deleteMutation.mutate(deleteModal.category._id)}
        title="Delete Category"
        message={`Delete "${deleteModal.category?.name}"? Products in this category may be affected.`}
        loading={deleteMutation.isPending}
      />
    </div>
  );
};
