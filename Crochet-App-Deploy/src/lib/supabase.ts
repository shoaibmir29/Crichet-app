import { createClient } from '@supabase/supabase-js';

// Supabase client configuration
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Check if Supabase is configured
export const isSupabaseConfigured = !!(supabaseUrl && supabaseAnonKey);

// Types for Supabase tables
export type SupabaseProduct = {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image_url: string;
  stock: number;
  featured: boolean;
  created_at: string;
};

export type SupabaseOrder = {
  id?: string;
  order_id: string;
  date: string;
  customer_name: string;
  email: string;
  phone: string;
  address: string;
  items: any; // JSONB field
  total: number;
  status: string;
  created_at?: string;
};
