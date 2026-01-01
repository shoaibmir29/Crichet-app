import { Product, OrderFormData } from '@/types';
import { supabase, isSupabaseConfigured, SupabaseProduct, SupabaseOrder } from './supabase';
import productsData from '@/data/products.json';
import fs from 'fs';
import path from 'path';

// Data source priority: Supabase > JSON files
const USE_SUPABASE = isSupabaseConfigured;

// ============================================
// SUPABASE METHODS (Primary)
// ============================================

async function fetchProductsFromSupabase(): Promise<Product[]> {
  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    return (data || []).map((p: SupabaseProduct) => ({
      id: p.id,
      name: p.name,
      description: p.description,
      price: p.price,
      category: p.category,
      imageUrl: p.image_url,
      stock: p.stock,
      featured: p.featured,
      createdAt: p.created_at,
    }));
  } catch (error) {
    console.error('Error fetching from Supabase:', error);
    throw error;
  }
}

async function saveOrderToSupabase(order: OrderFormData, orderId: string): Promise<void> {
  try {
    const orderData: SupabaseOrder = {
      order_id: orderId,
      date: new Date().toISOString(),
      customer_name: order.customerName,
      email: order.email,
      phone: order.phone,
      address: order.address,
      items: order.items,
      total: order.total,
      status: 'Pending',
    };

    const { error } = await supabase.from('orders').insert([orderData]);

    if (error) throw error;

    console.log('✅ Order saved to Supabase:', orderId);
  } catch (error) {
    console.error('Error saving to Supabase:', error);
    throw error;
  }
}

// ============================================
// JSON FILE METHODS (Fallback)
// ============================================

async function fetchProductsFromJSON(): Promise<Product[]> {
  return productsData as Product[];
}

async function saveOrderToJSON(order: OrderFormData, orderId: string): Promise<void> {
  try {
    const ordersPath = path.join(process.cwd(), 'src', 'data', 'orders.json');

    let orders = [];
    try {
      const ordersContent = fs.readFileSync(ordersPath, 'utf-8');
      orders = JSON.parse(ordersContent);
    } catch (error) {
      orders = [];
    }

    const newOrder = {
      orderId,
      date: new Date().toISOString(),
      ...order,
      status: 'Pending',
    };

    orders.push(newOrder);
    fs.writeFileSync(ordersPath, JSON.stringify(orders, null, 2), 'utf-8');

    console.log('✅ Order saved to JSON:', orderId);
  } catch (error) {
    console.error('Error saving order to JSON:', error);
    throw error;
  }
}

// ============================================
// PUBLIC API (Auto-selects data source)
// ============================================

export async function fetchProducts(): Promise<Product[]> {
  if (USE_SUPABASE) {
    console.log('🗄️  Using Supabase as data source');
    try {
      return await fetchProductsFromSupabase();
    } catch (error) {
      console.warn('⚠️ Supabase failed, falling back to JSON');
      return await fetchProductsFromJSON();
    }
  } else {
    console.log('📄 Using JSON file as data source');
    return await fetchProductsFromJSON();
  }
}

export async function fetchProductById(id: string): Promise<Product | null> {
  const products = await fetchProducts();
  return products.find((p) => p.id === id) || null;
}

export async function submitOrder(order: OrderFormData): Promise<string> {
  const orderId = `ORD${Date.now()}`;

  if (USE_SUPABASE) {
    console.log('🗄️  Saving order to Supabase');
    try {
      await saveOrderToSupabase(order, orderId);
    } catch (error) {
      console.warn('⚠️ Supabase failed, saving to JSON instead');
      await saveOrderToJSON(order, orderId);
    }
  } else {
    console.log('📄 Saving order to JSON file');
    await saveOrderToJSON(order, orderId);
  }

  return orderId;
}

// ============================================
// ADMIN METHODS (Supabase only)
// ============================================

export async function fetchAllOrders() {
  if (!USE_SUPABASE) {
    throw new Error('Supabase not configured');
  }

  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;

  return data || [];
}

export async function addProduct(product: Omit<Product, 'id' | 'createdAt'>) {
  if (!USE_SUPABASE) {
    throw new Error('Supabase not configured');
  }

  const productData: Partial<SupabaseProduct> = {
    name: product.name,
    description: product.description,
    price: product.price,
    category: product.category,
    image_url: product.imageUrl,
    stock: product.stock,
    featured: product.featured,
  };

  const { data, error } = await supabase
    .from('products')
    .insert([productData])
    .select();

  if (error) throw error;

  return data?.[0];
}

export async function updateOrderStatus(orderId: string, status: string) {
  if (!USE_SUPABASE) {
    throw new Error('Supabase not configured');
  }

  const { error } = await supabase
    .from('orders')
    .update({ status })
    .eq('order_id', orderId);

  if (error) throw error;
}

export async function deleteProduct(id: string) {
  if (!USE_SUPABASE) {
    throw new Error('Supabase not configured');
  }

  const { error } = await supabase
    .from('products')
    .delete()
    .eq('id', id);

  if (error) throw error;
}

export async function deleteOrder(orderId: string) {
  if (!USE_SUPABASE) {
    throw new Error('Supabase not configured');
  }

  const { error } = await supabase
    .from('orders')
    .delete()
    .eq('order_id', orderId);

  if (error) throw error;
}
