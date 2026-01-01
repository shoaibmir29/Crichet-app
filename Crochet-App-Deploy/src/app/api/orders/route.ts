import { NextResponse } from 'next/server';
import { submitOrder } from '@/lib/data-service';
import { OrderFormData } from '@/types';
import { apiRateLimiter, getClientIdentifier } from '@/lib/rate-limit';
import { validateOrderData, sanitizeString } from '@/lib/validation';

export async function POST(request: Request) {
  try {
    // Rate limiting - max 5 orders per hour per IP
    const identifier = getClientIdentifier(request);
    const rateLimit = await apiRateLimiter.check(identifier, 5);

    if (!rateLimit.success) {
      return NextResponse.json(
        { error: 'Too many orders. Please try again later.' },
        { status: 429 }
      );
    }

    const body = await request.json();

    // Validate required fields
    const { customerName, email, phone, address, items, total } = body;

    // Comprehensive validation
    const orderData = {
      name: customerName,
      email,
      phone,
      address,
      items,
      total: parseFloat(total),
    };

    const validation = validateOrderData(orderData);
    if (!validation.valid) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.errors },
        { status: 400 }
      );
    }

    // Sanitize inputs
    const sanitizedOrderData: OrderFormData = {
      customerName: sanitizeString(customerName),
      email: email.trim().toLowerCase(),
      phone: sanitizeString(phone),
      address: sanitizeString(address),
      items: items.map((item: any) => ({
        ...item,
        name: sanitizeString(item.name),
      })),
      total: parseFloat(total),
    };

    // Submit order
    const orderId = await submitOrder(sanitizedOrderData);

    return NextResponse.json(
      { success: true, orderId },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Error processing order:', error);
    return NextResponse.json(
      { error: 'Failed to process order. Please try again.' },
      { status: 500 }
    );
  }
}
