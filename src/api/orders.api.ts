import axiosInstance from '@/config/axios.config';
import { API } from '@/constants/apiEndpoints';
import { buildQueryString, type PaginationParams } from '@/helpers/api.helper';
import type { ApiResponse, PaginatedResponse, Order, OrderStatus } from '@/types';

export interface OrderStats {
  total: number;
  pending: number;
  processing: number;
  shipped: number;
  delivered: number;
  cancelled: number;
  totalRevenue: number;
}

export const ordersApi = {
  getAll: async (params: PaginationParams = {}): Promise<PaginatedResponse<Order>> => {
    const { data } = await axiosInstance.get(`${API.ORDERS.BASE}${buildQueryString(params)}`);
    return data;
  },

  getById: async (id: string): Promise<ApiResponse<Order>> => {
    const { data } = await axiosInstance.get(API.ORDERS.BY_ID(id));
    return data;
  },

  updateStatus: async (id: string, status: OrderStatus, note?: string): Promise<ApiResponse<Order>> => {
    const { data } = await axiosInstance.patch(API.ORDERS.STATUS(id), { status, note });
    return data;
  },

  getStats: async (): Promise<ApiResponse<OrderStats>> => {
    const { data } = await axiosInstance.get(API.ORDERS.STATS);
    return data;
  },
};
