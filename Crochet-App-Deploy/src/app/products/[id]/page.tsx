'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Product } from '@/types';
import ProductImage from '@/components/product/ProductImage';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Spinner from '@/components/ui/Spinner';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/context/ToastContext';
import { formatPrice } from '@/lib/utils';

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { addToCart } = useCart();
  const { showToast } = useToast();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    async function loadProduct() {
      try {
        const response = await fetch(`/api/products/${params.id}`);
        if (!response.ok) throw new Error('Product not found');
        const data = await response.json();
        setProduct(data);
      } catch (error) {
        console.error('Error loading product:', error);
      } finally {
        setLoading(false);
      }
    }

    loadProduct();
  }, [params.id]);

  const handleAddToCart = () => {
    if (!product) return;

    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      imageUrl: product.imageUrl,
      quantity,
    });

    showToast(`${product.name} added to cart!`, 'success');
  };

  if (loading) {
    return (
      <div className="container py-16 flex items-center justify-center min-h-[60vh]">
        <Spinner size="xl" label="Loading product..." />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container py-16 text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Product Not Found</h1>
        <p className="text-gray-600 mb-8">The product you're looking for doesn't exist.</p>
        <Button onClick={() => router.push('/')}>Back to Shop</Button>
      </div>
    );
  }

  return (
    <div className="container py-8">
      {/* Back Button */}
      <button
        onClick={() => router.back()}
        className="flex items-center text-gray-600 hover:text-primary-600 mb-6 transition-colors"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={2}
          stroke="currentColor"
          className="w-5 h-5 mr-2"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
        </svg>
        Back
      </button>

      {/* Product Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
        {/* Image */}
        <div className="relative aspect-square rounded-xl overflow-hidden bg-gray-100">
          <ProductImage src={product.imageUrl} alt={product.name} priority />

          {/* Badges */}
          <div className="absolute top-4 right-4 flex flex-col gap-2">
            {product.featured && <Badge variant="primary">Featured</Badge>}
            {product.stock === 0 && <Badge variant="error">Out of Stock</Badge>}
          </div>
        </div>

        {/* Details */}
        <div className="flex flex-col">
          <div className="mb-2">
            <Badge variant="secondary">{product.category}</Badge>
          </div>

          <h1 className="text-3xl md:text-4xl font-display font-bold text-gray-900 mb-4">
            {product.name}
          </h1>

          <p className="text-3xl font-bold text-primary-600 mb-6">
            {formatPrice(product.price)}
          </p>

          <div className="prose prose-gray mb-8">
            <p className="text-gray-700 leading-relaxed">{product.description}</p>
          </div>

          {/* Stock Info */}
          <div className="mb-6">
            {product.stock > 0 ? (
              <p className="text-sm text-green-600 font-medium">
                ✓ In Stock ({product.stock} available)
              </p>
            ) : (
              <p className="text-sm text-red-600 font-medium">
                ✗ Currently Out of Stock
              </p>
            )}
          </div>

          {/* Quantity Selector */}
          {product.stock > 0 && (
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Quantity
              </label>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-10 h-10 rounded-full border border-gray-300 hover:bg-gray-100 transition-colors flex items-center justify-center"
                >
                  <span className="text-lg font-medium">-</span>
                </button>
                <span className="w-12 text-center font-medium text-lg">{quantity}</span>
                <button
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  className="w-10 h-10 rounded-full border border-gray-300 hover:bg-gray-100 transition-colors flex items-center justify-center"
                >
                  <span className="text-lg font-medium">+</span>
                </button>
              </div>
            </div>
          )}

          {/* Add to Cart Button */}
          <Button
            size="lg"
            onClick={handleAddToCart}
            disabled={product.stock === 0}
            className="w-full md:w-auto"
          >
            {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
          </Button>

          {/* Additional Info */}
          <div className="mt-8 pt-8 border-t border-gray-200">
            <h3 className="font-semibold text-gray-900 mb-3">Product Information</h3>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>• Handmade with care</li>
              <li>• Unique crochet design</li>
              <li>• Free shipping on all orders</li>
              <li>• Each item is one-of-a-kind</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
