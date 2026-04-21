# Azure Bloom - Backend Requirements & Next.js Migration Guide

## 📋 Ringkasan Aplikasi

Azure Bloom adalah **marketplace e-commerce** dengan fitur:
- Multi-role system (Buyer, Seller, Admin)
- Product management
- Shopping cart & checkout
- Order management
- User profiles & addresses
- Payment methods
- Reviews & ratings
- Notification settings

---

## 🗄️ Database Schema

Berikut adalah tabel-tabel yang dibutuhkan beserta struktur lengkapnya:

### 1. **users** (Auth Table)
Gunakan provider auth pilihan Anda (NextAuth.js, Clerk, Auth0, dll)

```sql
-- Ini akan ditangani oleh auth provider
-- Yang perlu disimpan: id, email, password_hash, email_verified, created_at
```

### 2. **user_roles**
```sql
CREATE TYPE app_role AS ENUM ('buyer', 'seller', 'admin');

CREATE TABLE user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role app_role NOT NULL DEFAULT 'buyer',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    UNIQUE (user_id, role)
);

CREATE INDEX idx_user_roles_user_id ON user_roles(user_id);
```

### 3. **profiles**
```sql
CREATE TABLE profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    name TEXT NOT NULL,
    phone TEXT,
    avatar_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE INDEX idx_profiles_user_id ON profiles(user_id);
```

### 4. **addresses**
```sql
CREATE TABLE addresses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    label TEXT NOT NULL DEFAULT 'Home',
    recipient_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    address_line TEXT NOT NULL,
    city TEXT NOT NULL,
    province TEXT NOT NULL,
    postal_code TEXT NOT NULL,
    is_default BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE INDEX idx_addresses_user_id ON addresses(user_id);
```

### 5. **categories**
```sql
CREATE TABLE categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE,
    icon TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Seed data
INSERT INTO categories (name, icon) VALUES
  ('Electronics', 'Smartphone'),
  ('Fashion', 'Shirt'),
  ('Home & Living', 'Home'),
  ('Beauty & Health', 'Heart'),
  ('Sports', 'Dumbbell'),
  ('Books', 'BookOpen'),
  ('Food & Beverages', 'Coffee'),
  ('Automotive', 'Car');
```

### 6. **products**
```sql
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    seller_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    description TEXT,
    price DECIMAL(12,2) NOT NULL,
    original_price DECIMAL(12,2),
    stock INTEGER NOT NULL DEFAULT 0,
    images TEXT[] NOT NULL DEFAULT '{}',
    rating_avg DECIMAL(2,1) DEFAULT 0,
    rating_count INTEGER DEFAULT 0,
    sold_count INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE INDEX idx_products_seller_id ON products(seller_id);
CREATE INDEX idx_products_category_id ON products(category_id);
CREATE INDEX idx_products_is_active ON products(is_active);
CREATE INDEX idx_products_created_at ON products(created_at DESC);
```

### 7. **cart**
```sql
CREATE TABLE cart (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    quantity INTEGER NOT NULL DEFAULT 1,
    is_selected BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    UNIQUE (user_id, product_id)
);

CREATE INDEX idx_cart_user_id ON cart(user_id);
```

### 8. **orders**
```sql
CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    address_id UUID REFERENCES addresses(id) ON DELETE SET NULL,
    total_price DECIMAL(12,2) NOT NULL,
    shipping_cost DECIMAL(10,2) DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'pending',
    payment_method TEXT,
    tracking_number TEXT,
    shipped_at TIMESTAMP WITH TIME ZONE,
    delivered_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE INDEX idx_orders_user_id ON orders(user_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_created_at ON orders(created_at DESC);
```

### 9. **order_items**
```sql
CREATE TABLE order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(id) ON DELETE SET NULL,
    seller_id UUID NOT NULL REFERENCES users(id) ON DELETE SET NULL,
    product_name TEXT NOT NULL,
    product_image TEXT,
    quantity INTEGER NOT NULL,
    price DECIMAL(12,2) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE INDEX idx_order_items_order_id ON order_items(order_id);
CREATE INDEX idx_order_items_seller_id ON order_items(seller_id);
```

### 10. **product_reviews**
```sql
CREATE TABLE product_reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    UNIQUE (product_id, user_id)
);

CREATE INDEX idx_product_reviews_product_id ON product_reviews(product_id);
```

### 11. **payment_methods**
```sql
CREATE TABLE payment_methods (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type TEXT NOT NULL DEFAULT 'card',
    last_four TEXT NOT NULL,
    brand TEXT NOT NULL,
    exp_month INTEGER NOT NULL,
    exp_year INTEGER NOT NULL,
    is_default BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE INDEX idx_payment_methods_user_id ON payment_methods(user_id);
```

### 12. **notification_settings**
```sql
CREATE TABLE notification_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    email_notifications BOOLEAN DEFAULT true,
    sms_alerts BOOLEAN DEFAULT false,
    newsletter BOOLEAN DEFAULT true,
    order_updates BOOLEAN DEFAULT true,
    promotions BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);
```

---

## 🔌 API Endpoints Yang Dibutuhkan

### Authentication
```
POST   /api/auth/signup          - Register user baru
POST   /api/auth/login           - Login
POST   /api/auth/logout          - Logout
GET    /api/auth/session         - Get current session
POST   /api/auth/forgot-password - Request password reset
POST   /api/auth/reset-password  - Reset password
```

### User & Profile
```
GET    /api/profile              - Get current user profile
PUT    /api/profile              - Update profile
POST   /api/profile/avatar       - Upload avatar
GET    /api/users/:id            - Get user by ID (public info only)
```

### User Roles
```
GET    /api/roles                - Get current user roles
POST   /api/roles/request-seller - Request seller role
PUT    /api/roles/:id            - Update role (admin only)
```

### Addresses
```
GET    /api/addresses            - Get user addresses
POST   /api/addresses            - Create address
PUT    /api/addresses/:id        - Update address
DELETE /api/addresses/:id        - Delete address
PUT    /api/addresses/:id/default - Set as default
```

### Categories
```
GET    /api/categories           - Get all categories
POST   /api/categories           - Create category (admin only)
PUT    /api/categories/:id       - Update category (admin only)
DELETE /api/categories/:id       - Delete category (admin only)
```

### Products
```
GET    /api/products             - Get products (with filters)
  Query params:
    - categoryId
    - search
    - sortBy (price-asc, price-desc, newest, best-selling)
    - sellerId
    - page
    - limit
    
GET    /api/products/:id         - Get product detail
POST   /api/products             - Create product (seller only)
PUT    /api/products/:id         - Update product (seller/admin)
DELETE /api/products/:id         - Delete product (seller/admin)
GET    /api/products/seller/:sellerId - Get products by seller
```

### Cart
```
GET    /api/cart                 - Get user cart
POST   /api/cart                 - Add to cart
PUT    /api/cart/:id             - Update cart item
DELETE /api/cart/:id             - Remove from cart
DELETE /api/cart                 - Clear cart
PUT    /api/cart/:id/select      - Toggle select item
```

### Orders
```
GET    /api/orders               - Get user orders
POST   /api/orders               - Create order (checkout)
GET    /api/orders/:id           - Get order detail
PUT    /api/orders/:id/status    - Update order status (seller/admin)
GET    /api/orders/seller        - Get seller orders (seller only)
```

### Reviews
```
GET    /api/products/:id/reviews - Get product reviews
POST   /api/reviews              - Create review
PUT    /api/reviews/:id          - Update review
DELETE /api/reviews/:id          - Delete review
```

### Payment Methods
```
GET    /api/payment-methods      - Get user payment methods
POST   /api/payment-methods      - Add payment method
DELETE /api/payment-methods/:id  - Delete payment method
PUT    /api/payment-methods/:id/default - Set as default
```

### Notification Settings
```
GET    /api/notification-settings - Get settings
PUT    /api/notification-settings - Update settings
```

### Admin Dashboard
```
GET    /api/admin/stats          - Get dashboard stats
GET    /api/admin/users          - Get all users (with pagination)
GET    /api/admin/orders         - Get all orders
PUT    /api/admin/users/:id/role - Update user role
```

### File Upload
```
POST   /api/upload/avatar        - Upload avatar image
POST   /api/upload/product       - Upload product images
```

---

## 🛠️ Tech Stack Recommendations

### Backend Framework Options

#### Option 1: Next.js API Routes (Recommended untuk full-stack)
```
- Next.js 14+ dengan App Router
- API Routes di /app/api
- Prisma ORM
- PostgreSQL database
```

#### Option 2: Separate Backend (NestJS)
```
- NestJS framework
- Prisma atau TypeORM
- PostgreSQL
- JWT authentication
```

#### Option 3: tRPC + Next.js (Type-safe)
```
- Next.js 14+
- tRPC untuk type-safe API
- Prisma
- PostgreSQL
```

### Database
- **PostgreSQL** (recommended)
- Hosted options: Neon, Supabase (DB only), Railway, Vercel Postgres

### ORM
- **Prisma** (recommended) - Type-safe, auto-migration
- Drizzle ORM - Lightweight alternative

### Authentication
- **NextAuth.js** (recommended untuk Next.js)
- Clerk
- Auth0
- Lucia Auth

### File Upload/Storage
- **Vercel Blob** (jika deploy di Vercel)
- **Cloudinary** (recommended untuk images)
- **UploadThing**
- AWS S3
- Supabase Storage (jika masih mau pakai ini saja)

### Payment Gateway
- Midtrans (Indonesia)
- Stripe
- Xendit (Indonesia)

---

## 📦 Migrasi ke Next.js

### Struktur Folder Next.js 14+ (App Router)

```
azure-bloom-nextjs/
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   │   └── page.tsx
│   │   └── signup/
│   │       └── page.tsx
│   ├── (dashboard)/
│   │   ├── admin/
│   │   │   └── page.tsx
│   │   ├── cart/
│   │   │   └── page.tsx
│   │   ├── orders/
│   │   │   └── page.tsx
│   │   └── profile/
│   │       └── page.tsx
│   ├── (shop)/
│   │   ├── products/
│   │   │   ├── [id]/
│   │   │   │   └── page.tsx
│   │   │   └── page.tsx
│   │   └── checkout/
│   │       └── page.tsx
│   ├── api/
│   │   ├── auth/
│   │   │   └── [...nextauth]/
│   │   │       └── route.ts
│   │   ├── products/
│   │   │   ├── route.ts
│   │   │   └── [id]/
│   │   │       └── route.ts
│   │   ├── cart/
│   │   │   └── route.ts
│   │   ├── orders/
│   │   │   └── route.ts
│   │   └── ... (other endpoints)
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── ui/                    # shadcn components (copy dari existing)
│   ├── layout/
│   │   ├── Header.tsx
│   │   ├── Footer.tsx
│   │   └── Sidebar.tsx
│   ├── products/
│   │   ├── ProductCard.tsx
│   │   ├── ProductGrid.tsx
│   │   └── ProductFilter.tsx
│   ├── cart/
│   │   └── CartItem.tsx
│   └── ... (migrate from src/components)
├── lib/
│   ├── prisma.ts              # Prisma client
│   ├── auth.ts                # Auth config
│   ├── db/
│   │   └── queries/           # Database queries
│   └── utils.ts               # Utilities
├── hooks/                     # Copy dari src/hooks, adjust API calls
├── types/
│   └── index.ts               # TypeScript types
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── public/                    # Static files
├── .env
├── .env.example
├── next.config.js
├── package.json
├── tailwind.config.ts
└── tsconfig.json
```

### Migration Steps

#### 1. Setup Next.js Project
```bash
npx create-next-app@latest azure-bloom-nextjs
# Choose: App Router, TypeScript, Tailwind CSS, src directory: No
cd azure-bloom-nextjs
```

#### 2. Install Dependencies
```bash
# Core
npm install next react react-dom

# UI (shadcn/ui)
npm install @radix-ui/react-* lucide-react class-variance-authority clsx tailwind-merge

# Forms
npm install react-hook-form @hookform/resolvers zod

# State Management & Data Fetching
npm install @tanstack/react-query zustand

# Database & ORM
npm install prisma @prisma/client
npm install -D prisma

# Auth
npm install next-auth @auth/prisma-adapter bcryptjs
npm install -D @types/bcryptjs

# File Upload (choose one)
npm install @vercel/blob
# or
npm install cloudinary

# Utilities
npm install date-fns
```

#### 3. Setup Prisma
```bash
npx prisma init
```

Edit `prisma/schema.prisma` - saya akan buatkan file terpisah

#### 4. Setup Environment Variables
```env
# .env
DATABASE_URL="postgresql://user:password@localhost:5432/azure_bloom"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key-here"

# File Upload (pilih salah satu)
BLOB_READ_WRITE_TOKEN="..."
# or
CLOUDINARY_CLOUD_NAME="..."
CLOUDINARY_API_KEY="..."
CLOUDINARY_API_SECRET="..."

# Payment Gateway
MIDTRANS_SERVER_KEY="..."
MIDTRANS_CLIENT_KEY="..."
```

#### 5. Migrate Components
```bash
# Copy shadcn components
cp -r ../azure-bloom-ui-main/src/components/ui ./components/ui

# Migrate custom components - adjust imports:
# From: '@/integrations/supabase/client'
# To: '@/lib/prisma' atau '@/lib/api'
```

#### 6. Create API Routes
Saya akan buatkan contoh API routes di file terpisah

#### 7. Setup Authentication
Saya akan buatkan NextAuth config

---

## 🔐 Authorization Logic

### Middleware Protection
```typescript
// middleware.ts
import { withAuth } from "next-auth/middleware"

export default withAuth({
  callbacks: {
    authorized: ({ token, req }) => {
      // Protect /admin routes
      if (req.nextUrl.pathname.startsWith("/admin")) {
        return token?.role === "admin"
      }
      // Protect /dashboard routes
      if (req.nextUrl.pathname.startsWith("/dashboard")) {
        return !!token
      }
      return true
    },
  },
})

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*", "/checkout"],
}
```

### Role-based Access
```typescript
// lib/auth/permissions.ts
export function canManageProduct(userId: string, product: Product) {
  // Seller can manage their own products
  return product.seller_id === userId
}

export function canViewOrders(userRole: string) {
  return ["buyer", "seller", "admin"].includes(userRole)
}

export function isAdmin(userRole: string) {
  return userRole === "admin"
}
```

---

## 📊 Database Triggers & Functions

```sql
-- Auto-update updated_at column
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_products_updated_at
  BEFORE UPDATE ON products
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_orders_updated_at
  BEFORE UPDATE ON orders
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Auto-update product rating when review is added/updated
CREATE OR REPLACE FUNCTION update_product_rating()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE products
  SET 
    rating_avg = (
      SELECT COALESCE(AVG(rating)::DECIMAL(2,1), 0) 
      FROM product_reviews 
      WHERE product_id = NEW.product_id
    ),
    rating_count = (
      SELECT COUNT(*) 
      FROM product_reviews 
      WHERE product_id = NEW.product_id
    )
  WHERE id = NEW.product_id;
  
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER on_review_created
  AFTER INSERT OR UPDATE ON product_reviews
  FOR EACH ROW
  EXECUTE FUNCTION update_product_rating();

-- Auto-create profile on user signup (jika menggunakan trigger)
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (user_id, email, name)
  VALUES (NEW.id, NEW.email, COALESCE(NEW.name, NEW.email));
  
  INSERT INTO user_roles (user_id, role)
  VALUES (NEW.id, 'buyer');
  
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Note: Trigger ini tergantung auth provider yang digunakan
```

---

## 🚀 Deployment Options

### 1. Vercel (Recommended)
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Production
vercel --prod
```

### 2. Railway
- Push to GitHub
- Connect repo di Railway
- Auto-deploy on push

### 3. DigitalOcean App Platform
- Connect GitHub repo
- Configure build settings
- Deploy

### Database Hosting
- **Neon** (Serverless Postgres) - Free tier available
- **Supabase** (hanya database-nya)
- **Railway** (Database + App hosting)
- **Vercel Postgres**

---

## 📝 Next Steps

1. ✅ Setup Next.js project structure
2. ✅ Setup Prisma dengan schema yang sudah saya definisikan
3. ✅ Migrate UI components
4. ✅ Create API routes for each endpoint
5. ✅ Setup authentication (NextAuth.js)
6. ✅ Implement file upload
7. ✅ Setup payment gateway
8. ✅ Testing
9. ✅ Deploy

---

## 💡 Tips Migrasi

1. **Jangan hapus project lama** - Gunakan sebagai reference
2. **Migrate step by step** - Jangan semua sekaligus
3. **Test setiap fitur** - Pastikan working sebelum lanjut
4. **Use TypeScript strict mode** - Catch errors early
5. **Setup proper error handling** - User experience lebih baik
6. **Add loading states** - UI lebih responsive
7. **Implement caching** - Performance optimization

---

Butuh saya buatkan file-file konfigurasi lengkap (Prisma schema, API routes examples, NextAuth config, dll)?
