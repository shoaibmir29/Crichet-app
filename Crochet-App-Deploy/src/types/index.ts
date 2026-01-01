// Product type from Google Sheets
export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  imageUrl: string;
  stock: number;
  featured: boolean;
  createdAt: string;
}

// Cart item type (Product + quantity)
export interface CartItem {
  id: string;
  name: string;
  price: number;
  imageUrl: string;
  quantity: number;
}

// Order type for Google Sheets
export interface Order {
  orderId: string;
  date: string;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  items: Array<{
    productId: string;
    name: string;
    quantity: number;
    price: number;
  }>;
  total: number;
  status: string;
}

// Order form data (before submission)
export interface OrderFormData {
  customerName: string;
  email: string;
  phone: string;
  address: string;
  items: Array<{
    productId: string;
    name: string;
    quantity: number;
    price: number;
  }>;
  total: number;
}
