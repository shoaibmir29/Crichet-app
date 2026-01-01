# Crochet By Rei 🧶

A modern, secure e-commerce platform for handmade crochet items built with Next.js, Supabase, and Netlify.

## Features

- 🛍️ **Product Catalog** - Browse beautiful handmade crochet items
- 🛒 **Shopping Cart** - Add products and manage your cart
- 📦 **Order Management** - Place orders with email OTP verification
- 📍 **Order Tracking** - Track your order status with order ID
- 🔐 **Admin Panel** - Manage products and orders (Supabase Auth)
- 📱 **Fully Responsive** - Optimized for mobile, tablet, and desktop
- ⚡ **Fast & Secure** - Built with Next.js 16 and Turbopack
- 🔒 **Security Features** - Rate limiting, input validation, and sanitization

## Tech Stack

- **Frontend**: Next.js 16, React 19, TypeScript
- **Styling**: Tailwind CSS 4
- **Backend**: Next.js API Routes
- **Database**: Supabase (PostgreSQL)
- **Storage**: Supabase Storage
- **Authentication**: Supabase Auth
- **Deployment**: Netlify
- **Email**: Supabase Auth (OTP)

## Getting Started

### Prerequisites

- Node.js 18+ installed
- Supabase account
- Netlify account (for deployment)

### Local Development

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd crochet-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   
   Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
   
   Fill in your Supabase credentials:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   NEXT_PUBLIC_SITE_NAME="Crochet By Rei"
   NEXT_PUBLIC_SITE_URL=http://localhost:3010
   ```

4. **Set up Supabase** (see DEPLOYMENT.md for detailed instructions)
   - Create database tables
   - Set up Row Level Security policies
   - Create storage bucket for product images
   - Create admin user

5. **Run the development server**
   ```bash
   npm run dev
   ```
   
   Open [http://localhost:3010](http://localhost:3010) in your browser.

## Project Structure

```
crochet-app/
├── src/
│   ├── app/                 # Next.js App Router pages
│   │   ├── api/            # API routes
│   │   ├── admin/          # Admin panel pages
│   │   ├── cart/           # Shopping cart page
│   │   └── track-order/    # Order tracking page
│   ├── components/         # React components
│   │   ├── admin/          # Admin components
│   │   ├── cart/           # Cart components
│   │   ├── checkout/       # Checkout components
│   │   ├── layout/         # Layout components
│   │   ├── product/        # Product components
│   │   └── ui/             # Reusable UI components
│   ├── context/            # React Context providers
│   ├── lib/                # Utility functions and services
│   │   ├── rate-limit.ts   # Rate limiting
│   │   ├── validation.ts   # Input validation
│   │   └── data-service.ts # Supabase queries
│   └── types/              # TypeScript type definitions
├── public/                 # Static assets
├── netlify.toml            # Netlify configuration
├── DEPLOYMENT.md           # Deployment guide
└── package.json            # Dependencies and scripts
```

## Security Features

✅ **Rate Limiting** - Protects API endpoints from abuse
- Orders: 5 per hour per IP
- Admin actions: 10 per minute
- Auth attempts: 5 per 15 minutes

✅ **Input Validation** - All user inputs are validated and sanitized

✅ **Authentication** - Supabase Auth with role-based access control

✅ **Row Level Security** - Database-level security policies

✅ **Security Headers** - CSP, XSS protection, frame denial

✅ **HTTPS Only** - Enforced in production

## Deployment

See [DEPLOYMENT.md](DEPLOYMENT.md) for detailed deployment instructions to Netlify.

Quick steps:
1. Push your code to GitHub/GitLab/Bitbucket
2. Connect repository to Netlify
3. Set environment variables
4. Deploy!

## Admin Panel

Access the admin panel at `/admin/login`

**Default Admin Setup:**
1. Create a user in Supabase Auth
2. Update their role to 'admin' in the user_profiles table
3. Log in with their credentials

**Admin Features:**
- Add/edit/delete products
- Upload product images to Supabase Storage
- View and manage orders
- Update order status
- Delete orders

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is proprietary and owned by Crochet By Rei.

## Support

For support, email your-email@example.com or visit [sprintstacklabs.com](https://sprintstacklabs.com)

---

Created with ❤️ in Kashmir by [Sprint Stack Labs](https://sprintstacklabs.com/)
