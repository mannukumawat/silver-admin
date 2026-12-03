import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, MapPin, Package, Truck, CheckCircle, Clock } from 'lucide-react';
import { Select } from '@/components/common/Select/Select';
import { Button } from '@/components/common/Button/Button';
import { OrderStatusBadge, PaymentStatusBadge } from '@/components/common/Badge/Badge';
import { Spinner } from '@/components/common/Spinner/Spinner';
import { ordersApi } from '@/api/orders.api';
import { QUERY_KEYS } from '@/constants/queryKeys';
import { formatCurrency, formatDateTime } from '@/utils/format.utils';
import { ROUTES } from '@/constants/routes';
import { notify } from '@/components/common/Toast/toast';
import type { OrderStatus } from '@/types';

const statusOptions = [
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'processing', label: 'Processing' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
  { value: 'returned', label: 'Returned' },
];

export const OrderDetail = () => {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const [newStatus, setNewStatus] = useState('');

  const { data: orderData, isLoading } = useQuery({
    queryKey: QUERY_KEYS.ORDERS.DETAIL(id!),
    queryFn: () => ordersApi.getById(id!),
    enabled: !!id,
  });

  const updateStatusMutation = useMutation({
    mutationFn: () => ordersApi.updateStatus(id!, newStatus as OrderStatus),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.ORDERS.DETAIL(id!) });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.ORDERS.ALL });
      notify.success('Order status updated');
      setNewStatus('');
    },
  });

  const order = orderData?.data;

  if (isLoading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner size="lg" className="text-primary-600" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="text-center py-16">
        <p className="text-gray-500">Order not found.</p>
        <Link to={ROUTES.ORDERS.LIST} className="text-primary-600 text-sm mt-2 inline-block">← Back to orders</Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <Link to={ROUTES.ORDERS.LIST} className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors">
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h2 className="text-xl font-semibold text-gray-900 font-mono">{order.orderNumber}</h2>
            <p className="text-sm text-gray-500">{formatDateTime(order.createdAt)}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <OrderStatusBadge status={order.orderStatus} />
          <PaymentStatusBadge status={order.paymentStatus} />
        </div>
      </div>

      {/* Update Status */}
      <div className="card p-4 flex items-center gap-4 flex-wrap">
        <Select
          options={[{ value: '', label: 'Update status...' }, ...statusOptions]}
          value={newStatus}
          onChange={(e) => setNewStatus(e.target.value)}
          className="w-52"
        />
        <Button
          disabled={!newStatus || newStatus === order.orderStatus}
          loading={updateStatusMutation.isPending}
          onClick={() => updateStatusMutation.mutate()}
          size="sm"
        >
          Update Status
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Order Items */}
        <div className="lg:col-span-2 card">
          <div className="px-6 py-4 border-b border-gray-200 flex items-center gap-2">
            <Package size={18} className="text-gray-500" />
            <h3 className="font-semibold text-gray-900">Order Items</h3>
          </div>
          <div className="divide-y divide-gray-100">
            {order.items.map((item, i) => (
              <div key={i} className="flex items-center gap-4 px-6 py-4">
                {item.product?.images?.[0] ? (
                  <img src={item.product.images[0]} alt={item.product.name} className="w-14 h-14 rounded-lg object-cover bg-gray-100" />
                ) : (
                  <div className="w-14 h-14 rounded-lg bg-gray-100 flex items-center justify-center">
                    <Package size={20} className="text-gray-400" />
                  </div>
                )}
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{item.product?.name}</p>
                  <p className="text-xs text-gray-500 mt-0.5">Qty: {item.quantity} × {formatCurrency(item.price)}</p>
                </div>
                <p className="font-semibold text-gray-900">{formatCurrency(item.quantity * item.price)}</p>
              </div>
            ))}
          </div>
          {/* Totals */}
          <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 space-y-2">
            {[
              { label: 'Subtotal', value: order.amounts.subtotal },
              { label: 'Discount', value: -order.amounts.discount },
              { label: 'Shipping', value: order.amounts.shipping },
              { label: 'Tax', value: order.amounts.tax },
            ].map(({ label, value }) => (
              <div key={label} className="flex justify-between text-sm text-gray-600">
                <span>{label}</span>
                <span className={value < 0 ? 'text-green-600' : ''}>{formatCurrency(Math.abs(value))}</span>
              </div>
            ))}
            <div className="flex justify-between font-bold text-gray-900 pt-2 border-t border-gray-200">
              <span>Total</span>
              <span>{formatCurrency(order.amounts.total)}</span>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {/* Customer */}
          <div className="card p-5">
            <h3 className="font-semibold text-gray-900 mb-3">Customer</h3>
            <p className="text-sm font-medium text-gray-900">{order.user?.name}</p>
            <p className="text-xs text-gray-500">{order.user?.email}</p>
            <p className="text-xs text-gray-500">{order.user?.phone}</p>
          </div>

          {/* Shipping Address */}
          <div className="card p-5">
            <div className="flex items-center gap-2 mb-3">
              <MapPin size={16} className="text-gray-500" />
              <h3 className="font-semibold text-gray-900">Shipping Address</h3>
            </div>
            <address className="text-sm text-gray-600 not-italic leading-relaxed">
              <strong>{order.shippingAddress.name}</strong><br />
              {order.shippingAddress.line1}<br />
              {order.shippingAddress.line2 && <>{order.shippingAddress.line2}<br /></>}
              {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.pincode}<br />
              📞 {order.shippingAddress.phone}
            </address>
          </div>

          {/* Timeline */}
          <div className="card p-5">
            <div className="flex items-center gap-2 mb-4">
              <Truck size={16} className="text-gray-500" />
              <h3 className="font-semibold text-gray-900">Timeline</h3>
            </div>
            <div className="space-y-3">
              {order.timeline.map((event, i) => (
                <div key={i} className="flex gap-3">
                  <div className="flex-shrink-0 mt-0.5">
                    {i === 0 ? (
                      <CheckCircle size={16} className="text-green-500" />
                    ) : (
                      <Clock size={16} className="text-gray-400" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900 capitalize">{event.status}</p>
                    <p className="text-xs text-gray-400">{formatDateTime(event.timestamp)}</p>
                    {event.note && <p className="text-xs text-gray-500 mt-0.5">{event.note}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
