import { useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Save } from 'lucide-react';
import { Input } from '@/components/common/Input/Input';
import { Select } from '@/components/common/Select/Select';
import { Button } from '@/components/common/Button/Button';
import { productsApi } from '@/api/products.api';
import { categoriesApi } from '@/api/categories.api';
import { QUERY_KEYS } from '@/constants/queryKeys';
import { productSchema, type ProductInput } from '@/utils/validators';
import { ROUTES } from '@/constants/routes';
import { notify } from '@/components/common/Toast/toast';

export const ProductForm = () => {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isEditing = !!id;

  const { data: productData } = useQuery({
    queryKey: QUERY_KEYS.PRODUCTS.DETAIL(id!),
    queryFn: () => productsApi.getById(id!),
    enabled: isEditing,
  });

  const { data: categoriesData } = useQuery({
    queryKey: QUERY_KEYS.CATEGORIES.LIST(),
    queryFn: () => categoriesApi.getAll({ limit: 100 }),
  });

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProductInput>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      hallmark: false,
      stock: 0,
      tags: [],
    },
  });

  useEffect(() => {
    if (productData?.data) {
      const p = productData.data;
      reset({
        name: p.name,
        description: p.description,
        category: typeof p.category === 'string' ? p.category : p.category._id,
        price: p.price,
        discountPrice: p.discountPrice,
        stock: p.stock,
        weight: p.weight,
        material: p.material,
        purity: p.purity,
        hallmark: p.hallmark,
        tags: p.tags,
      });
    }
  }, [productData, reset]);

  const mutation = useMutation({
    mutationFn: (data: ProductInput) =>
      isEditing ? productsApi.update(id!, data) : productsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.PRODUCTS.ALL });
      notify.success(isEditing ? 'Product updated!' : 'Product created!');
      navigate(ROUTES.PRODUCTS.LIST);
    },
  });

  const categoryOptions = [
    { value: '', label: 'Select category' },
    ...(categoriesData?.data?.map((c) => ({ value: c._id, label: c.name })) ?? []),
  ];

  const onSubmit = (data: ProductInput) => mutation.mutate(data);

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center gap-4">
        <Link to={ROUTES.PRODUCTS.LIST} className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors">
          <ArrowLeft size={20} />
        </Link>
        <h2 className="text-xl font-semibold text-gray-900">
          {isEditing ? 'Edit Product' : 'Add Product'}
        </h2>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="card p-6 space-y-4">
          <h3 className="font-semibold text-gray-800 border-b border-gray-100 pb-3">Basic Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <Input
                label="Product Name"
                placeholder="e.g. Sterling Silver Ring"
                required
                error={errors.name?.message}
                {...register('name')}
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description <span className="text-red-500">*</span>
              </label>
              <textarea
                rows={4}
                className={`input-field resize-none ${errors.description ? 'input-error' : ''}`}
                placeholder="Describe the product..."
                {...register('description')}
              />
              {errors.description && (
                <p className="mt-1 text-xs text-red-600">{errors.description.message}</p>
              )}
            </div>
            <Controller
              name="category"
              control={control}
              render={({ field }) => (
                <Select
                  label="Category"
                  options={categoryOptions}
                  error={errors.category?.message}
                  required
                  {...field}
                />
              )}
            />
            <Input
              label="Material"
              placeholder="e.g. 925 Sterling Silver"
              required
              error={errors.material?.message}
              {...register('material')}
            />
            <Input
              label="Purity"
              placeholder="e.g. 92.5%"
              error={errors.purity?.message}
              {...register('purity')}
            />
            <Input
              label="Weight (grams)"
              type="number"
              step="0.01"
              required
              error={errors.weight?.message}
              {...register('weight', { valueAsNumber: true })}
            />
          </div>
        </div>

        <div className="card p-6 space-y-4">
          <h3 className="font-semibold text-gray-800 border-b border-gray-100 pb-3">Pricing & Inventory</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input
              label="MRP (₹)"
              type="number"
              required
              error={errors.price?.message}
              {...register('price', { valueAsNumber: true })}
            />
            <Input
              label="Sale Price (₹)"
              type="number"
              hint="Leave empty if no discount"
              error={errors.discountPrice?.message}
              {...register('discountPrice', { valueAsNumber: true })}
            />
            <Input
              label="Stock Quantity"
              type="number"
              required
              error={errors.stock?.message}
              {...register('stock', { valueAsNumber: true })}
            />
          </div>
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="hallmark"
              className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              {...register('hallmark')}
            />
            <label htmlFor="hallmark" className="text-sm font-medium text-gray-700">
              BIS Hallmarked
            </label>
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <Link to={ROUTES.PRODUCTS.LIST} className="btn-secondary">Cancel</Link>
          <Button type="submit" loading={isSubmitting || mutation.isPending} leftIcon={<Save size={16} />}>
            {isEditing ? 'Save Changes' : 'Create Product'}
          </Button>
        </div>
      </form>
    </div>
  );
};
