const BASE = '/api/v1';

export const API = {
  AUTH: {
    LOGIN: `${BASE}/auth/login`,
    LOGOUT: `${BASE}/auth/logout`,
    REFRESH_TOKEN: `${BASE}/auth/refresh-token`,
    ME: `${BASE}/auth/me`,
  },
  USERS: {
    BASE: `${BASE}/admin/users`,
    BY_ID: (id: string) => `${BASE}/admin/users/${id}`,
    STATS: `${BASE}/admin/users/stats`,
  },
  PRODUCTS: {
    BASE: `${BASE}/products`,
    BY_ID: (id: string) => `${BASE}/products/${id}`,
    STOCK: (id: string) => `${BASE}/products/${id}/stock`,
  },
  ORDERS: {
    BASE: `${BASE}/orders`,
    BY_ID: (id: string) => `${BASE}/admin/orders/${id}`,
    STATUS: (id: string) => `${BASE}/admin/orders/${id}/status`,
    STATS: `${BASE}/admin/orders/stats`,
  },
  CATEGORIES: {
    BASE: `${BASE}/categories`,
    BY_ID: (id: string) => `${BASE}/categories/${id}`,
  },
  DASHBOARD: {
    STATS: `${BASE}/admin/dashboard/stats`,
    REVENUE: `${BASE}/admin/dashboard/revenue`,
    TOP_PRODUCTS: `${BASE}/admin/dashboard/top-products`,
    RECENT_ORDERS: `${BASE}/admin/dashboard/recent-orders`,
  },
} as const;
