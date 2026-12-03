import axiosInstance from '@/config/axios.config';
import { API } from '@/constants/apiEndpoints';
import { buildQueryString, type PaginationParams } from '@/helpers/api.helper';
import type { ApiResponse, PaginatedResponse, Category } from '@/types';

export interface CreateCategoryPayload {
  name: string;
  parent?: string;
  image?: string;
}

export const categoriesApi = {
  getAll: async (params: PaginationParams = {}): Promise<PaginatedResponse<Category>> => {
    const { data } = await axiosInstance.get(`${API.CATEGORIES.BASE}${buildQueryString(params)}`);
    return data;
  },

  create: async (payload: CreateCategoryPayload): Promise<ApiResponse<Category>> => {
    const { data } = await axiosInstance.post(API.CATEGORIES.BASE, payload);
    return data;
  },

  update: async (id: string, payload: Partial<CreateCategoryPayload>): Promise<ApiResponse<Category>> => {
    const { data } = await axiosInstance.put(API.CATEGORIES.BY_ID(id), payload);
    return data;
  },

  delete: async (id: string): Promise<ApiResponse<null>> => {
    const { data } = await axiosInstance.delete(API.CATEGORIES.BY_ID(id));
    return data;
  },
};
