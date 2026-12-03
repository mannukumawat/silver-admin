import axiosInstance from '@/config/axios.config';
import { API } from '@/constants/apiEndpoints';
import type { ApiResponse, DashboardStats, RevenueData, Product, Order } from '@/types';

export const dashboardApi = {
  getStats: async (): Promise<ApiResponse<DashboardStats>> => {
    const { data } = await axiosInstance.get(API.DASHBOARD.STATS);
    return data;
  },

  getRevenueChart: async (period: 'week' | 'month' | 'year' = 'month'): Promise<ApiResponse<RevenueData[]>> => {
    const { data } = await axiosInstance.get(`${API.DASHBOARD.REVENUE}?period=${period}`);
    return data;
  },

  getTopProducts: async (limit = 5): Promise<ApiResponse<Product[]>> => {
    const { data } = await axiosInstance.get(`${API.DASHBOARD.TOP_PRODUCTS}?limit=${limit}`);
    return data;
  },

  getRecentOrders: async (limit = 10): Promise<ApiResponse<Order[]>> => {
    const { data } = await axiosInstance.get(`${API.DASHBOARD.RECENT_ORDERS}?limit=${limit}`);
    return data;
  },
};
