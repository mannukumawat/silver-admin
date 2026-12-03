export const ROUTES = {
  LOGIN: '/login',
  DASHBOARD: '/',
  USERS: {
    LIST: '/users',
    DETAIL: '/users/:id',
  },
  PRODUCTS: {
    LIST: '/products',
    CREATE: '/products/new',
    EDIT: '/products/:id/edit',
  },
  ORDERS: {
    LIST: '/orders',
    DETAIL: '/orders/:id',
  },
  CATEGORIES: {
    LIST: '/categories',
  },
  SETTINGS: '/settings',
} as const;

export const buildRoute = {
  userDetail: (id: string) => `/users/${id}`,
  productEdit: (id: string) => `/products/${id}/edit`,
  orderDetail: (id: string) => `/orders/${id}`,
};
