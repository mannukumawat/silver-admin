export const QUERY_KEYS = {
  AUTH: {
    ME: ['auth', 'me'] as const,
  },
  DASHBOARD: {
    STATS: ['dashboard', 'stats'] as const,
    REVENUE: (period: string) => ['dashboard', 'revenue', period] as const,
    TOP_PRODUCTS: ['dashboard', 'top-products'] as const,
    RECENT_ORDERS: ['dashboard', 'recent-orders'] as const,
  },
  USERS: {
    ALL: ['users'] as const,
    LIST: (params: Record<string, unknown>) => ['users', 'list', params] as const,
    DETAIL: (id: string) => ['users', id] as const,
    STATS: ['users', 'stats'] as const,
  },
  PRODUCTS: {
    ALL: ['products'] as const,
    LIST: (params: Record<string, unknown>) => ['products', 'list', params] as const,
    DETAIL: (id: string) => ['products', id] as const,
  },
  ORDERS: {
    ALL: ['orders'] as const,
    LIST: (params: Record<string, unknown>) => ['orders', 'list', params] as const,
    DETAIL: (id: string) => ['orders', id] as const,
    STATS: ['orders', 'stats'] as const,
  },
  CATEGORIES: {
    ALL: ['categories'] as const,
    LIST: (params?: Record<string, unknown>) => ['categories', 'list', params] as const,
  },
} as const;
