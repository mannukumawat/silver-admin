import axiosInstance from '@/config/axios.config';
import { API } from '@/constants/apiEndpoints';
import { buildQueryString, type PaginationParams } from '@/helpers/api.helper';
import type { ApiResponse, PaginatedResponse, Product } from '@/types';

export interface CreateProductPayload {
  name: string;
  description: string;
  category: string;
  price: number;
  discountPrice?: number;
  stock: number;
  weight: number;
  material: string;
  purity?: string;
  hallmark?: boolean;
  tags?: string[];
}

export const productsApi = {
  getAll: async (params: PaginationParams = {}): Promise<PaginatedResponse<Product>> => {
    const { data } = await axiosInstance.get(`${API.PRODUCTS.BASE}${buildQueryString(params)}`);
    return data;
  },

  getById: async (id: string): Promise<ApiResponse<Product>> => {
    const { data } = await axiosInstance.get(API.PRODUCTS.BY_ID(id));
    return data;
  },

  create: async (payload: FormData | CreateProductPayload): Promise<ApiResponse<Product>> => {
    const isFormData = payload instanceof FormData;
    const { data } = await axiosInstance.post(API.PRODUCTS.BASE, payload, {
      headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : {},
    });
    return data;
  },

  update: async (id: string, payload: FormData | Partial<CreateProductPayload>): Promise<ApiResponse<Product>> => {
    const isFormData = payload instanceof FormData;
    const { data } = await axiosInstance.put(API.PRODUCTS.BY_ID(id), payload, {
      headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : {},
    });
    return data;
  },

  delete: async (id: string): Promise<ApiResponse<null>> => {
    const { data } = await axiosInstance.delete(API.PRODUCTS.BY_ID(id));
    return data;
  },

  updateStock: async (id: string, stock: number): Promise<ApiResponse<Product>> => {
    const { data } = await axiosInstance.patch(API.PRODUCTS.STOCK(id), { stock });
    return data;
  },
};
