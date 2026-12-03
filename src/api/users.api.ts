import axiosInstance from '@/config/axios.config';
import { API } from '@/constants/apiEndpoints';
import { buildQueryString, type PaginationParams } from '@/helpers/api.helper';
import type { ApiResponse, PaginatedResponse, User } from '@/types';

export interface UserStats {
  total: number;
  active: number;
  inactive: number;
  newThisMonth: number;
}

export const usersApi = {
  getAll: async (params: PaginationParams = {}): Promise<PaginatedResponse<User>> => {
    const { data } = await axiosInstance.get(`${API.USERS.BASE}${buildQueryString(params)}`);
    return data;
  },

  getById: async (id: string): Promise<ApiResponse<User>> => {
    const { data } = await axiosInstance.get(API.USERS.BY_ID(id));
    return data;
  },

  update: async (id: string, payload: Partial<User>): Promise<ApiResponse<User>> => {
    const { data } = await axiosInstance.put(API.USERS.BY_ID(id), payload);
    return data;
  },

  delete: async (id: string): Promise<ApiResponse<null>> => {
    const { data } = await axiosInstance.delete(API.USERS.BY_ID(id));
    return data;
  },

  toggleStatus: async (id: string, isActive: boolean): Promise<ApiResponse<User>> => {
    const { data } = await axiosInstance.patch(API.USERS.BY_ID(id), { isActive });
    return data;
  },

  getStats: async (): Promise<ApiResponse<UserStats>> => {
    const { data } = await axiosInstance.get(API.USERS.STATS);
    return data;
  },
};
