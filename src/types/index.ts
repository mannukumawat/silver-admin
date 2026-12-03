export interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
}

export interface PaginatedResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export interface User {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  role: string;
  avatar?: string;
  isVerified: boolean;
  isActive: boolean;
  dob?: string;
  gender?: string;
  anniversary?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  _id: string;
  name: string;
  slug: string;
  description: string;
  category: string | Category;
  subcategory?: string;
  price: number;
  discountPrice?: number;
  images: string[];
  stock: number;
  weight: number;
  material: string;
  purity?: string;
  hallmark: boolean;
  tags: string[];
  ratings: { average: number; count: number };
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  parent?: string | Category;
  image?: string;
  isActive: boolean;
  createdAt: string;
}

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | 'returned';

export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded' | 'partially_refunded';

export interface OrderItem {
  product: Product;
  quantity: number;
  price: number;
  discountPrice?: number;
}

export interface Order {
  _id: string;
  orderNumber: string;
  user: User;
  items: OrderItem[];
  shippingAddress: Address;
  paymentMethod: string;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  timeline: { status: string; timestamp: string; note?: string }[];
  amounts: {
    subtotal: number;
    discount: number;
    shipping: number;
    tax: number;
    total: number;
  };
  tracking?: { carrier: string; trackingId: string; url?: string };
  createdAt: string;
  updatedAt: string;
}

export interface Address {
  _id?: string;
  name: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  type: 'home' | 'work' | 'other';
  isDefault: boolean;
}

export interface DashboardStats {
  totalRevenue: number;
  revenueChange: number;
  totalOrders: number;
  ordersChange: number;
  totalUsers: number;
  usersChange: number;
  totalProducts: number;
  productsChange: number;
  pendingOrders: number;
  lowStockProducts: number;
}

export interface RevenueData {
  date: string;
  revenue: number;
  orders: number;
}
