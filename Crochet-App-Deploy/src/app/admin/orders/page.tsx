'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import AdminNav from '@/components/admin/AdminNav';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Spinner from '@/components/ui/Spinner';
import { formatPrice } from '@/lib/utils';

interface Order {
  id: string;
  order_id: string;
  date: string;
  customer_name: string;
  email: string;
  phone: string;
  address: string;
  items: any[];
  total: number;
  status: string;
  created_at: string;
}

export default function AdminOrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingOrder, setUpdatingOrder] = useState<string | null>(null);
  const [deletingOrder, setDeletingOrder] = useState<string | null>(null);

  useEffect(() => {
    // Check if admin is logged in
    const token = localStorage.getItem('admin_token');
    if (!token) {
      router.push('/admin/login');
      return;
    }

    fetchOrders();
  }, [router]);

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem('admin_token');

      const response = await fetch('/api/admin/orders', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch orders');
      }

      setOrders(data.orders);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    setUpdatingOrder(orderId);

    try {
      const token = localStorage.getItem('admin_token');

      const response = await fetch('/api/admin/orders', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ orderId, status: newStatus }),
      });

      if (!response.ok) {
        throw new Error('Failed to update order status');
      }

      // Update local state
      setOrders(orders.map(order =>
        order.order_id === orderId ? { ...order, status: newStatus } : order
      ));
    } catch (err: any) {
      alert(`Error: ${err.message}`);
    } finally {
      setUpdatingOrder(null);
    }
  };

  const deleteOrder = async (orderId: string) => {
    if (!confirm('Are you sure you want to delete this order? This action cannot be undone.')) {
      return;
    }

    setDeletingOrder(orderId);

    try {
      const token = localStorage.getItem('admin_token');

      const response = await fetch(`/api/admin/orders?orderId=${orderId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to delete order');
      }

      // Remove from local state
      setOrders(orders.filter(order => order.order_id !== orderId));
      alert('Order deleted successfully');
    } catch (err: any) {
      alert(`Error: ${err.message}`);
    } finally {
      setDeletingOrder(null);
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, any> = {
      'Pending': 'warning',
      'Processing': 'info',
      'Shipped': 'primary',
      'Delivered': 'success',
      'Cancelled': 'error',
    };

    return <Badge variant={variants[status] || 'info'}>{status}</Badge>;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100">
        <AdminNav />
        <div className="container py-16 flex justify-center">
          <Spinner size="xl" label="Loading orders..." />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <AdminNav />

      <div className="container py-6 sm:py-8 px-4">
        <div className="mb-4 sm:mb-6">
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-gray-900 mb-2">
            Order Management
          </h1>
          <p className="text-sm sm:text-base text-gray-600">
            Total Orders: {orders.length}
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {orders.length === 0 ? (
          <Card className="text-center py-12">
            <p className="text-gray-500">No orders yet</p>
          </Card>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <Card key={order.id} padding="md">
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                  {/* Order Info */}
                  <div className="flex-grow">
                    <div className="flex items-center gap-3 mb-3">
                      <h3 className="font-semibold text-lg">{order.order_id}</h3>
                      {getStatusBadge(order.status)}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-gray-600">
                      <div>
                        <strong>Customer:</strong> {order.customer_name}
                      </div>
                      <div>
                        <strong>Email:</strong> {order.email}
                      </div>
                      <div>
                        <strong>Phone:</strong> {order.phone}
                      </div>
                      <div>
                        <strong>Date:</strong> {new Date(order.date).toLocaleDateString()}
                      </div>
                    </div>

                    <div className="mt-3 text-sm text-gray-600">
                      <strong>Address:</strong> {order.address}
                    </div>

                    {/* Items */}
                    <div className="mt-4">
                      <strong className="text-sm text-gray-700">Items:</strong>
                      <ul className="mt-2 space-y-1">
                        {order.items.map((item: any, idx: number) => (
                          <li key={idx} className="text-sm text-gray-600">
                            {item.name} x {item.quantity} - {formatPrice(item.price * item.quantity)}
                          </li>
                        ))}
                      </ul>
                      <div className="mt-2 font-bold text-primary-600">
                        Total: {formatPrice(order.total)}
                      </div>
                    </div>
                  </div>

                  {/* Status Update & Actions */}
                  <div className="md:w-48 space-y-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Update Status:
                      </label>
                      <select
                        value={order.status}
                        onChange={(e) => updateOrderStatus(order.order_id, e.target.value)}
                        disabled={updatingOrder === order.order_id}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                      >
                        <option value="Pending">Pending</option>
                        <option value="Processing">Processing</option>
                        <option value="Shipped">Shipped</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </div>

                    <button
                      onClick={() => deleteOrder(order.order_id)}
                      disabled={deletingOrder === order.order_id}
                      className="w-full px-3 py-2 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      {deletingOrder === order.order_id ? 'Deleting...' : 'Delete Order'}
                    </button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
