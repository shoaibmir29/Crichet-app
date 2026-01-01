'use client';

import { useCart } from '@/context/CartContext';
import { formatPrice } from '@/lib/utils';
import Button from '@/components/ui/Button';
import { useRouter } from 'next/navigation';

export default function CartSummary() {
  const { total, itemCount } = useCart();
  const router = useRouter();

  return (
    <div className="bg-gray-50 rounded-xl p-6 sticky top-20">
      <h2 className="text-xl font-bold text-gray-900 mb-4">Order Summary</h2>

      <div className="space-y-3 mb-6">
        <div className="flex justify-between text-gray-600">
          <span>Items ({itemCount})</span>
          <span>{formatPrice(total)}</span>
        </div>
        <div className="flex justify-between text-gray-600">
          <span>Shipping</span>
          <span className="text-green-600 font-medium">Free</span>
        </div>
        <div className="border-t border-gray-300 pt-3 flex justify-between text-lg font-bold text-gray-900">
          <span>Total</span>
          <span className="text-primary-600">{formatPrice(total)}</span>
        </div>
      </div>

      <Button
        fullWidth
        size="lg"
        onClick={() => router.push('/checkout')}
        disabled={itemCount === 0}
      >
        Proceed to Checkout
      </Button>

      <p className="text-xs text-gray-500 text-center mt-4">
        Shipping and taxes calculated at checkout
      </p>
    </div>
  );
}
