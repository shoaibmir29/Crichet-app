'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import { formatPrice } from '@/lib/utils';

interface Order {
  order_id: string;
  date: string;
  customer_name: string;
  email: string;
  items: any[];
  total: number;
  status: string;
  created_at: string;
}

function TrackOrderContent() {
  const searchParams = useSearchParams();
  const [orderId, setOrderId] = useState('');
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const orderIdParam = searchParams.get('orderId');
    if (orderIdParam) {
      setOrderId(orderIdParam);
      trackOrder(orderIdParam);
    }
  }, [searchParams]);

  const trackOrder = async (id: string = orderId) => {
    if (!id.trim()) {
      setError('Please enter an order ID');
      return;
    }

    setLoading(true);
    setError('');
    setOrder(null);

    try {
      const response = await fetch(`/api/orders/${id}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Order not found');
      }

      setOrder(data.order);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch order details');
    } finally {
      setLoading(false);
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

    return <Badge variant={variants[status] || 'info'} size="lg">{status}</Badge>;
  };

  const getStatusProgress = (status: string) => {
    const statusSteps = ['Pending', 'Processing', 'Shipped', 'Delivered'];
    const currentIndex = statusSteps.indexOf(status);

    if (status === 'Cancelled') {
      return -1;
    }

    return currentIndex;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-pink-50 to-purple-50 py-8 sm:py-12 px-4">
      <div className="container max-w-4xl">
        <div className="text-center mb-6 sm:mb-8">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-display font-bold bg-gradient-to-r from-primary-600 via-pink-600 to-purple-600 bg-clip-text text-transparent mb-3 sm:mb-4 px-2">
            Track Your Order
          </h1>
          <p className="text-sm sm:text-base text-gray-600 px-4">
            Enter your order ID to check the status of your order
          </p>
        </div>

        {/* Search Form */}
        <Card className="mb-8">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1">
              <Input
                label="Order ID"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                placeholder="ORD1234567890"
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    trackOrder();
                  }
                }}
              />
            </div>
            <div className="flex items-end">
              <Button
                onClick={() => trackOrder()}
                loading={loading}
                size="lg"
                fullWidth
                className="sm:w-auto"
              >
                Track Order
              </Button>
            </div>
          </div>
          {error && (
            <p className="mt-3 text-sm text-red-500">{error}</p>
          )}
        </Card>

        {/* Order Details */}
        {order && (
          <div className="animate-fade-in-up space-y-6">
            {/* Status Card */}
            <Card>
              <div className="text-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                  Order #{order.order_id}
                </h2>
                <p className="text-sm text-gray-600">
                  Placed on {new Date(order.date).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </p>
              </div>

              <div className="flex justify-center mb-8">
                {getStatusBadge(order.status)}
              </div>

              {/* Status Progress */}
              {order.status !== 'Cancelled' && (
                <div className="mb-8 px-2 sm:px-0">
                  <div className="flex justify-between items-center relative">
                    {['Pending', 'Processing', 'Shipped', 'Delivered'].map((step, index) => {
                      const currentProgress = getStatusProgress(order.status);
                      const isCompleted = index <= currentProgress;
                      const isCurrent = index === currentProgress;

                      return (
                        <div key={step} className="flex flex-col items-center flex-1 relative">
                          {index < 3 && (
                            <div
                              className={`absolute top-4 sm:top-5 left-1/2 w-full h-0.5 sm:h-1 -z-10 transition-colors duration-500 ${
                                isCompleted ? 'bg-primary-600' : 'bg-gray-200'
                              }`}
                            />
                          )}
                          <div
                            className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center mb-2 transition-all duration-500 ${
                              isCompleted
                                ? 'bg-primary-600 text-white scale-110'
                                : 'bg-gray-200 text-gray-400'
                            } ${isCurrent ? 'ring-2 sm:ring-4 ring-primary-200' : ''}`}
                          >
                            {isCompleted ? (
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                fill="none"
                                viewBox="0 0 24 24"
                                strokeWidth={3}
                                stroke="currentColor"
                                className="w-4 h-4 sm:w-6 sm:h-6"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  d="M4.5 12.75l6 6 9-13.5"
                                />
                              </svg>
                            ) : (
                              <span className="text-xs sm:text-sm font-bold">{index + 1}</span>
                            )}
                          </div>
                          <p className={`text-[10px] sm:text-xs font-medium text-center px-1 ${isCompleted ? 'text-primary-600' : 'text-gray-400'}`}>
                            {step}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Customer Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="text-xs text-gray-600 mb-1">Customer Name</p>
                  <p className="font-semibold text-gray-900">{order.customer_name}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-600 mb-1">Email</p>
                  <p className="font-semibold text-gray-900">{order.email}</p>
                </div>
              </div>
            </Card>

            {/* Order Items */}
            <Card>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Order Items</h3>
              <div className="space-y-3">
                {order.items.map((item: any, index: number) => (
                  <div
                    key={index}
                    className="flex justify-between items-center p-3 bg-gray-50 rounded-lg"
                  >
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900">{item.name}</p>
                      <p className="text-sm text-gray-600">Quantity: {item.quantity}</p>
                    </div>
                    <p className="font-bold text-primary-600">
                      {formatPrice(item.price * item.quantity)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-6 pt-4 border-t border-gray-200">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-bold text-gray-900">Total</span>
                  <span className="text-2xl font-bold text-primary-600">
                    {formatPrice(order.total)}
                  </span>
                </div>
              </div>
            </Card>

            {/* Help Section */}
            <Card className="bg-gradient-to-br from-primary-50 to-pink-50">
              <div className="text-center">
                <h3 className="text-lg font-bold text-gray-900 mb-2">
                  Need Help?
                </h3>
                <p className="text-sm text-gray-600 mb-4">
                  If you have any questions about your order, please contact us.
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <a
                    href="mailto:support@crochetbyrei.com"
                    className="inline-flex items-center justify-center px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
                  >
                    📧 Email Support
                  </a>
                  <a
                    href="/"
                    className="inline-flex items-center justify-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors text-sm font-medium"
                  >
                    🏠 Back to Home
                  </a>
                </div>
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-br from-primary-50 via-pink-50 to-purple-50 py-8 sm:py-12 px-4 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    }>
      <TrackOrderContent />
    </Suspense>
  );
}
