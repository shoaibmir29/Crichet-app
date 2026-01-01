# Deployment Guide - Crochet By Rei

## Prerequisites

1. **Netlify Account** - Sign up at https://netlify.com
2. **Supabase Account** - Sign up at https://supabase.com
3. **Git Repository** - Your code should be in a Git repository (GitHub, GitLab, or Bitbucket)

## Step 1: Supabase Setup

### 1.1 Create a Supabase Project
1. Go to https://supabase.com/dashboard
2. Click "New Project"
3. Fill in your project details
4. Wait for the project to be created

### 1.2 Set Up Database Tables
Run the following SQL in the Supabase SQL Editor:

```sql
-- Products table
CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  category TEXT NOT NULL,
  image_url TEXT NOT NULL,
  stock INTEGER NOT NULL DEFAULT 0,
  featured BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Orders table
CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id TEXT UNIQUE NOT NULL,
  date TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  address TEXT NOT NULL,
  items JSONB NOT NULL,
  total DECIMAL(10, 2) NOT NULL,
  status TEXT DEFAULT 'Pending',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User profiles table (for admin auth)
CREATE TABLE IF NOT EXISTS user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT DEFAULT 'user',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Trigger to auto-create user profile
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_profiles (id, role)
  VALUES (new.id, 'user');
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Enable Row Level Security
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

-- Policies for products (public read, admin write)
CREATE POLICY "Public can view products"
  ON products FOR SELECT
  USING (true);

CREATE POLICY "Admins can insert products"
  ON products FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Admins can update products"
  ON products FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Admins can delete products"
  ON products FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Policies for orders
CREATE POLICY "Anyone can create orders"
  ON orders FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Admins can view all orders"
  ON orders FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Admins can update orders"
  ON orders FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Admins can delete orders"
  ON orders FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Policy for user profiles
CREATE POLICY "Users can view own profile"
  ON user_profiles FOR SELECT
  USING (auth.uid() = id);
```

### 1.3 Create Storage Bucket
1. Go to Storage in Supabase dashboard
2. Create a new bucket named `product-images`
3. Make it public
4. Add storage policies:

```sql
-- Allow public read access to product images
CREATE POLICY "Public Access"
ON storage.objects FOR SELECT
USING (bucket_id = 'product-images');

-- Allow uploads to product images bucket
CREATE POLICY "Admin Upload"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'product-images');
```

### 1.4 Create Admin User
1. Go to Authentication > Users
2. Add a new user with your admin email
3. After creation, run this SQL to make them admin:

```sql
UPDATE user_profiles
SET role = 'admin'
WHERE id = (SELECT id FROM auth.users WHERE email = 'your-admin-email@example.com');
```

### 1.5 Get Credentials
1. Go to Project Settings > API
2. Copy your **Project URL** and **anon/public key**

## Step 2: Netlify Deployment

### 2.1 Connect Repository
1. Log in to Netlify
2. Click "Add new site" > "Import an existing project"
3. Choose your Git provider
4. Select your repository
5. Configure build settings:
   - **Build command**: `npm run build`
   - **Publish directory**: `.next`

### 2.2 Install Next.js Plugin
The `@netlify/plugin-nextjs` will be automatically installed via `netlify.toml`

### 2.3 Set Environment Variables
In Netlify dashboard, go to Site settings > Environment variables and add:

```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
NEXT_PUBLIC_SITE_NAME=Crochet By Rei
NEXT_PUBLIC_SITE_URL=https://your-site.netlify.app
```

### 2.4 Deploy
1. Click "Deploy site"
2. Wait for the build to complete
3. Your site will be live!

## Step 3: Post-Deployment

### 3.1 Update Site URL
1. In Netlify, set a custom domain or use the provided `.netlify.app` URL
2. Update the `NEXT_PUBLIC_SITE_URL` environment variable with your actual URL
3. Redeploy if needed

### 3.2 Test Everything
1. Visit your site
2. Test product browsing
3. Test cart functionality
4. Test order placement
5. Test admin login
6. Test admin product management

### 3.3 Configure Email (Optional)
For OTP emails, configure Supabase Auth:
1. Go to Authentication > Settings
2. Configure email templates
3. Set up SMTP (or use Supabase's default)

## Security Checklist

- [x] Environment variables are set in Netlify (not in code)
- [x] `.env.local` is in `.gitignore`
- [x] Row Level Security is enabled on all tables
- [x] Rate limiting is implemented on API routes
- [x] Input validation and sanitization is in place
- [x] Security headers are configured in `netlify.toml`
- [x] Admin authentication uses Supabase Auth
- [x] Product images are stored in Supabase Storage

## Troubleshooting

### Build Fails
- Check build logs in Netlify
- Ensure all dependencies are in `package.json`
- Verify environment variables are set

### API Routes Don't Work
- Ensure `@netlify/plugin-nextjs` is installed
- Check function logs in Netlify dashboard

### Images Not Loading
- Verify Supabase storage bucket is public
- Check storage policies are set correctly
- Ensure image URLs are correct

### Admin Can't Log In
- Verify admin user exists in Supabase Auth
- Check user_profiles role is set to 'admin'
- Clear browser cache and cookies

## Support

For issues or questions:
- Check Netlify documentation: https://docs.netlify.com
- Check Supabase documentation: https://supabase.com/docs
- Review Next.js documentation: https://nextjs.org/docs

---

Created with ❤️ in Kashmir by Sprint Stack Labs
https://sprintstacklabs.com/
