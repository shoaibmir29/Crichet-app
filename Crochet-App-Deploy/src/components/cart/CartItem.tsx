'use client';

import Image from 'next/image';
import { CartItem as CartItemType } from '@/types';
import { useCart } from '@/context/CartContext';
import { formatPrice } from '@/lib/utils';

interface CartItemProps {
  item: CartItemType;
}

export default function CartItem({ item }: CartItemProps) {
  const { updateQuantity, removeFromCart } = useCart();

  return (
    <div className="flex flex-col sm:flex-row gap-4 py-4 border-b border-gray-200 last:border-0">
      <div className="flex gap-4 flex-1">
        {/* Image */}
        <div className="relative w-20 h-20 sm:w-24 sm:h-24 flex-shrink-0 rounded-lg overflow-hidden bg-gray-100">
          <Image
            src={item.imageUrl}
            alt={item.name}
            fill
            sizes="(max-width: 640px) 80px, 96px"
            className="object-cover"
          />
        </div>

        {/* Details */}
        <div className="flex-grow min-w-0">
          <h3 className="font-semibold text-gray-900 text-sm sm:text-base">{item.name}</h3>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">{formatPrice(item.price)} each</p>

          {/* Quantity Controls */}
          <div className="flex items-center gap-2 sm:gap-3 mt-2 sm:mt-3">
            <button
              onClick={() => updateQuantity(item.id, item.quantity - 1)}
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-gray-300 hover:bg-gray-100 transition-colors flex items-center justify-center"
              disabled={item.quantity <= 1}
              aria-label="Decrease quantity"
            >
              <span className="text-base sm:text-lg font-medium">-</span>
            </button>
            <span className="w-8 sm:w-10 text-center font-medium text-gray-900 text-sm sm:text-base">{item.quantity}</span>
            <button
              onClick={() => updateQuantity(item.id, item.quantity + 1)}
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-gray-300 hover:bg-gray-100 transition-colors flex items-center justify-center"
              aria-label="Increase quantity"
            >
              <span className="text-base sm:text-lg font-medium">+</span>
            </button>
          </div>
        </div>
      </div>

      {/* Price & Remove */}
      <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-between sm:min-w-[100px]">
        <span className="font-bold text-base sm:text-lg text-gray-900 order-2 sm:order-2">
          {formatPrice(item.price * item.quantity)}
        </span>
        <button
          onClick={() => removeFromCart(item.id)}
          className="text-red-500 hover:text-red-700 text-xs sm:text-sm font-medium transition-colors order-1 sm:order-1"
        >
          Remove
        </button>
      </div>
    </div>
  );
}
