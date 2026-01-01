import { NextResponse } from 'next/server';
import { validateAdminToken } from '@/lib/admin-auth';
import { addProduct, deleteProduct } from '@/lib/data-service';
import { apiRateLimiter, getClientIdentifier } from '@/lib/rate-limit';
import { validateProductData, sanitizeString } from '@/lib/validation';

export async function POST(request: Request) {
  try {
    // Rate limiting
    const identifier = getClientIdentifier(request);
    const rateLimit = await apiRateLimiter.check(identifier, 10); // 10 requests per minute

    if (!rateLimit.success) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again later.' },
        { status: 429 }
      );
    }

    // Verify admin authentication
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.replace('Bearer ', '');

    if (!token || !validateAdminToken(token)) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const product = await request.json();

    // Validate product data
    const validation = validateProductData(product);
    if (!validation.valid) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.errors },
        { status: 400 }
      );
    }

    // Sanitize inputs
    const sanitizedProduct = {
      ...product,
      name: sanitizeString(product.name),
      description: sanitizeString(product.description),
      category: sanitizeString(product.category),
    };

    const newProduct = await addProduct(sanitizedProduct);

    return NextResponse.json(
      { success: true, product: newProduct },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Error adding product:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to add product' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    // Rate limiting
    const identifier = getClientIdentifier(request);
    const rateLimit = await apiRateLimiter.check(identifier, 10);

    if (!rateLimit.success) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again later.' },
        { status: 429 }
      );
    }

    // Verify admin authentication
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.replace('Bearer ', '');

    if (!token || !validateAdminToken(token)) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id || id.trim().length === 0) {
      return NextResponse.json(
        { error: 'Product ID required' },
        { status: 400 }
      );
    }

    // Sanitize ID
    const sanitizedId = sanitizeString(id);

    await deleteProduct(sanitizedId);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Error deleting product:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to delete product' },
      { status: 500 }
    );
  }
}
