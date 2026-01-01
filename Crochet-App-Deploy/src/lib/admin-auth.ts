// Admin authentication using Supabase Auth with role-based access
import { supabase } from './supabase';

// Check if a user has admin role in the database
export async function getUserRole(userId: string): Promise<string | null> {
  try {
    const { data, error } = await supabase
      .from('user_profiles')
      .select('role')
      .eq('id', userId)
      .single();

    if (error || !data) {
      return null;
    }

    return data.role;
  } catch {
    return null;
  }
}

export async function signInAdmin(email: string, password: string) {
  // First, sign in the user
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    throw new Error(error.message);
  }

  if (!data.user) {
    throw new Error('Authentication failed');
  }

  // Check if user has admin role
  const role = await getUserRole(data.user.id);

  if (role !== 'admin') {
    // Sign them out since they're not an admin
    await supabase.auth.signOut();
    throw new Error('Unauthorized: You do not have admin access');
  }

  return data;
}

export async function signOutAdmin() {
  const { error } = await supabase.auth.signOut();
  if (error) {
    throw new Error(error.message);
  }
}

export async function getAdminSession() {
  const { data: { session }, error } = await supabase.auth.getSession();

  if (error) {
    throw new Error(error.message);
  }

  return session;
}

export async function validateAdminToken(token: string): Promise<boolean> {
  try {
    const { data: { user }, error } = await supabase.auth.getUser(token);

    if (error || !user) {
      return false;
    }

    // Verify the user has admin role
    const role = await getUserRole(user.id);
    return role === 'admin';
  } catch {
    return false;
  }
}
