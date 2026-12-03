import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { DollarSign, ShoppingBag, Users, Package, AlertTriangle, Clock } from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { StatCard } from '@/components/common/Stat/StatCard';
import { Badge, OrderStatusBadge } from '@/components/common/Badge/Badge';
import { dashboardApi } from '@/api/dashboard.api';
import { QUERY_KEYS } from '@/constants/queryKeys';
import { formatCurrency, formatDate, formatNumber } from '@/utils/format.utils';

type RevenuePeriod = 'week' | 'month' | 'year';

export const Dashboard = () => {
  const [revenuePeriod, setRevenuePeriod] = useState<RevenuePeriod>('month');

  const { data: statsData, isLoading: statsLoading } = useQuery({
    queryKey: QUERY_KEYS.DASHBOARD.STATS,
    queryFn: dashboardApi.getStats,
  });

  const { data: revenueData, isLoading: revenueLoading } = useQuery({
    queryKey: QUERY_KEYS.DASHBOARD.REVENUE(revenuePeriod),
    queryFn: () => dashboardApi.getRevenueChart(revenuePeriod),
  });

  const { data: recentOrdersData } = useQuery({
    queryKey: QUERY_KEYS.DASHBOARD.RECENT_ORDERS,
    queryFn: dashboardApi.getRecentOrders,
  });

  const { data: topProductsData } = useQuery({
    queryKey: QUERY_KEYS.DASHBOARD.TOP_PRODUCTS,
    queryFn: dashboardApi.getTopProducts,
  });

  const stats = statsData?.data;
  const revenueChartData = revenueData?.data ?? [];
  const recentOrders = recentOrdersData?.data ?? [];
  const topProducts = topProductsData?.data ?? [];

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Total Revenue"
          value={stats ? formatCurrency(stats.totalRevenue) : '—'}
          change={stats?.revenueChange}
          icon={<DollarSign size={20} className="text-primary-600" />}
          iconBg="bg-primary-100"
          loading={statsLoading}
        />
        <StatCard
          label="Total Orders"
          value={stats ? formatNumber(stats.totalOrders) : '—'}
          change={stats?.ordersChange}
          icon={<ShoppingBag size={20} className="text-blue-600" />}
          iconBg="bg-blue-100"
          loading={statsLoading}
        />
        <StatCard
          label="Total Users"
          value={stats ? formatNumber(stats.totalUsers) : '—'}
          change={stats?.usersChange}
          icon={<Users size={20} className="text-green-600" />}
          iconBg="bg-green-100"
          loading={statsLoading}
        />
        <StatCard
          label="Total Products"
          value={stats ? formatNumber(stats.totalProducts) : '—'}
          change={stats?.productsChange}
          icon={<Package size={20} className="text-purple-600" />}
          iconBg="bg-purple-100"
          loading={statsLoading}
        />
      </div>

      {/* Alert row */}
      {stats && (stats.pendingOrders > 0 || stats.lowStockProducts > 0) && (
        <div className="flex flex-wrap gap-3">
          {stats.pendingOrders > 0 && (
            <div className="flex items-center gap-2 px-4 py-2 bg-yellow-50 border border-yellow-200 rounded-lg text-sm text-yellow-800">
              <Clock size={16} />
              <span><strong>{stats.pendingOrders}</strong> pending orders need attention</span>
            </div>
          )}
          {stats.lowStockProducts > 0 && (
            <div className="flex items-center gap-2 px-4 py-2 bg-red-50 border border-red-200 rounded-lg text-sm text-red-800">
              <AlertTriangle size={16} />
              <span><strong>{stats.lowStockProducts}</strong> products low on stock</span>
            </div>
          )}
        </div>
      )}

      {/* Revenue Chart */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-base font-semibold text-gray-900">Revenue Overview</h2>
          <div className="flex gap-1">
            {(['week', 'month', 'year'] as RevenuePeriod[]).map((p) => (
              <button
                key={p}
                onClick={() => setRevenuePeriod(p)}
                className={`px-3 py-1 rounded text-xs font-medium capitalize transition-colors ${
                  revenuePeriod === p
                    ? 'bg-primary-600 text-white'
                    : 'text-gray-500 hover:bg-gray-100'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
        {revenueLoading ? (
          <div className="h-64 bg-gray-100 rounded-lg animate-pulse" />
        ) : (
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={revenueChartData}>
              <defs>
                <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#bc6e14" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#bc6e14" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 12 }} tickLine={false} axisLine={false} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
              <Tooltip formatter={(v: number) => [formatCurrency(v), 'Revenue']} />
              <Area type="monotone" dataKey="revenue" stroke="#bc6e14" strokeWidth={2} fill="url(#revenueGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <div className="card">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-base font-semibold text-gray-900">Recent Orders</h2>
          </div>
          <div className="divide-y divide-gray-100">
            {recentOrders.length === 0 ? (
              <p className="px-6 py-8 text-center text-sm text-gray-400">No recent orders</p>
            ) : (
              recentOrders.slice(0, 8).map((order) => (
                <div key={order._id} className="flex items-center justify-between px-6 py-3">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{order.orderNumber}</p>
                    <p className="text-xs text-gray-500">{order.user?.name} · {formatDate(order.createdAt)}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold text-gray-900">
                      {formatCurrency(order.amounts.total)}
                    </span>
                    <OrderStatusBadge status={order.orderStatus} />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Top Products */}
        <div className="card">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-base font-semibold text-gray-900">Top Products</h2>
          </div>
          <div className="divide-y divide-gray-100">
            {topProducts.length === 0 ? (
              <p className="px-6 py-8 text-center text-sm text-gray-400">No data available</p>
            ) : (
              topProducts.map((product, i) => (
                <div key={product._id} className="flex items-center gap-4 px-6 py-3">
                  <span className="text-xs font-bold text-gray-400 w-5">#{i + 1}</span>
                  {product.images?.[0] ? (
                    <img src={product.images[0]} alt={product.name} className="w-10 h-10 rounded-lg object-cover bg-gray-100" />
                  ) : (
                    <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center">
                      <Package size={16} className="text-gray-400" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{product.name}</p>
                    <p className="text-xs text-gray-500">{formatCurrency(product.price)}</p>
                  </div>
                  <Badge variant={product.stock > 10 ? 'success' : product.stock > 0 ? 'warning' : 'danger'}>
                    {product.stock} in stock
                  </Badge>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
