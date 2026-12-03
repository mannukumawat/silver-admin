import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Mail, Phone, Calendar, MapPin, ShoppingBag } from 'lucide-react';
import { usersApi } from '@/api/users.api';
import { ordersApi } from '@/api/orders.api';
import { QUERY_KEYS } from '@/constants/queryKeys';
import { Badge, OrderStatusBadge } from '@/components/common/Badge/Badge';
import { Spinner } from '@/components/common/Spinner/Spinner';
import { formatCurrency, formatDate, formatDateTime } from '@/utils/format.utils';
import { ROUTES } from '@/constants/routes';

export const UserDetail = () => {
  const { id } = useParams<{ id: string }>();

  const { data: userData, isLoading: userLoading } = useQuery({
    queryKey: QUERY_KEYS.USERS.DETAIL(id!),
    queryFn: () => usersApi.getById(id!),
    enabled: !!id,
  });

  const { data: ordersData } = useQuery({
    queryKey: QUERY_KEYS.ORDERS.LIST({ user: id, limit: 10 }),
    queryFn: () => ordersApi.getAll({ user: id, limit: 10 }),
    enabled: !!id,
  });

  const user = userData?.data;
  const orders = ordersData?.data ?? [];

  if (userLoading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner size="lg" className="text-primary-600" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="text-center py-16">
        <p className="text-gray-500">User not found.</p>
        <Link to={ROUTES.USERS.LIST} className="text-primary-600 text-sm mt-2 inline-block">← Back to users</Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link to={ROUTES.USERS.LIST} className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors">
          <ArrowLeft size={20} />
        </Link>
        <h2 className="text-xl font-semibold text-gray-900">User Profile</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile card */}
        <div className="card p-6 flex flex-col items-center text-center gap-4">
          <div className="w-20 h-20 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold text-3xl">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">{user.name}</h3>
            <Badge variant={user.role === 'admin' || user.role === 'super_admin' ? 'primary' : 'neutral'} className="mt-1">
              {user.role.replace('_', ' ')}
            </Badge>
          </div>
          <div className="w-full space-y-3 text-left border-t border-gray-100 pt-4">
            <div className="flex items-center gap-3 text-sm text-gray-600">
              <Mail size={16} className="text-gray-400 flex-shrink-0" />
              <span className="truncate">{user.email}</span>
            </div>
            {user.phone && (
              <div className="flex items-center gap-3 text-sm text-gray-600">
                <Phone size={16} className="text-gray-400 flex-shrink-0" />
                <span>{user.phone}</span>
              </div>
            )}
            {user.dob && (
              <div className="flex items-center gap-3 text-sm text-gray-600">
                <Calendar size={16} className="text-gray-400 flex-shrink-0" />
                <span>DOB: {formatDate(user.dob)}</span>
              </div>
            )}
            <div className="flex items-center gap-3 text-sm text-gray-600">
              <Calendar size={16} className="text-gray-400 flex-shrink-0" />
              <span>Joined: {formatDateTime(user.createdAt)}</span>
            </div>
          </div>
          <Badge variant={user.isActive ? 'success' : 'danger'} dot className="self-start">
            {user.isActive ? 'Active' : 'Inactive'}
          </Badge>
        </div>

        {/* Orders */}
        <div className="lg:col-span-2 card">
          <div className="px-6 py-4 border-b border-gray-200 flex items-center gap-2">
            <ShoppingBag size={18} className="text-gray-500" />
            <h3 className="font-semibold text-gray-900">Recent Orders ({ordersData?.pagination?.total ?? 0})</h3>
          </div>
          <div className="divide-y divide-gray-100">
            {orders.length === 0 ? (
              <div className="px-6 py-12 text-center">
                <MapPin size={32} className="text-gray-200 mx-auto mb-2" />
                <p className="text-gray-400 text-sm">No orders found</p>
              </div>
            ) : (
              orders.map((order) => (
                <div key={order._id} className="flex items-center justify-between px-6 py-4">
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{order.orderNumber}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{formatDate(order.createdAt)} · {order.items.length} item(s)</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-sm font-bold text-gray-900">{formatCurrency(order.amounts.total)}</span>
                    <OrderStatusBadge status={order.orderStatus} />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
