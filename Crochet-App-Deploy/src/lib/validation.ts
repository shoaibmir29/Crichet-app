// Input validation and sanitization utilities

// Email validation
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// Phone validation (basic international format)
export function isValidPhone(phone: string): boolean {
  const phoneRegex = /^[\d\s\-\+\(\)]+$/;
  return phoneRegex.test(phone) && phone.replace(/\D/g, '').length >= 10;
}

// Sanitize string input (remove dangerous characters)
export function sanitizeString(input: string): string {
  return input
    .trim()
    .replace(/[<>]/g, '') // Remove angle brackets to prevent HTML injection
    .substring(0, 500); // Limit length
}

// Validate and sanitize product data
export interface ProductInput {
  name: string;
  description: string;
  price: number;
  category: string;
  imageUrl: string;
  stock: number;
  featured: boolean;
}

export function validateProductData(data: any): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!data.name || typeof data.name !== 'string' || data.name.trim().length < 2) {
    errors.push('Product name must be at least 2 characters');
  }

  if (!data.description || typeof data.description !== 'string' || data.description.trim().length < 10) {
    errors.push('Product description must be at least 10 characters');
  }

  if (typeof data.price !== 'number' || data.price <= 0 || data.price > 1000000) {
    errors.push('Price must be a positive number less than 1,000,000');
  }

  if (!data.category || typeof data.category !== 'string' || data.category.trim().length < 2) {
    errors.push('Category must be at least 2 characters');
  }

  if (!data.imageUrl || typeof data.imageUrl !== 'string' || !isValidUrl(data.imageUrl)) {
    errors.push('Invalid image URL');
  }

  if (typeof data.stock !== 'number' || data.stock < 0 || data.stock > 10000) {
    errors.push('Stock must be between 0 and 10,000');
  }

  if (typeof data.featured !== 'boolean') {
    errors.push('Featured must be a boolean value');
  }

  return { valid: errors.length === 0, errors };
}

// Validate order data
export interface OrderInput {
  name: string;
  email: string;
  phone: string;
  address: string;
  items: any[];
  total: number;
}

export function validateOrderData(data: any): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!data.name || typeof data.name !== 'string' || data.name.trim().length < 2) {
    errors.push('Name must be at least 2 characters');
  }

  if (!data.email || !isValidEmail(data.email)) {
    errors.push('Invalid email address');
  }

  if (!data.phone || !isValidPhone(data.phone)) {
    errors.push('Invalid phone number');
  }

  if (!data.address || typeof data.address !== 'string' || data.address.trim().length < 10) {
    errors.push('Address must be at least 10 characters');
  }

  if (!Array.isArray(data.items) || data.items.length === 0) {
    errors.push('Order must contain at least one item');
  }

  if (typeof data.total !== 'number' || data.total <= 0) {
    errors.push('Invalid order total');
  }

  return { valid: errors.length === 0, errors };
}

// URL validation
export function isValidUrl(url: string): boolean {
  try {
    const urlObj = new URL(url);
    return urlObj.protocol === 'http:' || urlObj.protocol === 'https:';
  } catch {
    return false;
  }
}

// Validate order ID format
export function isValidOrderId(orderId: string): boolean {
  return /^ORD\d{10,15}$/.test(orderId);
}

// Sanitize order ID (only allow alphanumeric and specific characters)
export function sanitizeOrderId(orderId: string): string {
  return orderId.replace(/[^A-Z0-9]/gi, '').toUpperCase();
}

// Prevent SQL injection by validating inputs
export function isSafeInput(input: string): boolean {
  // Check for common SQL injection patterns
  const sqlPatterns = [
    /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|EXECUTE)\b)/i,
    /(--|;|\/\*|\*\/|xp_|sp_)/i,
    /('|(\\'))/,
  ];

  return !sqlPatterns.some(pattern => pattern.test(input));
}
