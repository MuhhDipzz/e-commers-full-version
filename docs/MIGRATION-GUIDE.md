# 🚀 Step-by-Step Migration Guide: Azure Bloom ke Next.js

## Prerequisites

- Node.js 18+ terinstall
- PostgreSQL database (lokal atau cloud)
- Git
- Code editor (VS Code recommended)

---

## Phase 1: Setup Project Baru (Hari 1-2)

### Step 1: Create Next.js Project

```bash
# Buat project Next.js baru
npx create-next-app@latest azure-bloom-nextjs

# Pilih options:
# ✔ Would you like to use TypeScript? Yes
# ✔ Would you like to use ESLint? Yes
# ✔ Would you like to use Tailwind CSS? Yes
# ✔ Would you like to use `src/` directory? No
# ✔ Would you like to use App Router? Yes
# ✔ Would you like to customize the default import alias? No

cd azure-bloom-nextjs
```

### Step 2: Install Dependencies

```bash
# Core dependencies
npm install @prisma/client @tanstack/react-query next-auth @auth/prisma-adapter bcryptjs zod

# UI components (shadcn/ui)
npm install @radix-ui/react-accordion @radix-ui/react-alert-dialog @radix-ui/react-avatar
npm install @radix-ui/react-checkbox @radix-ui/react-dialog @radix-ui/react-dropdown-menu
npm install @radix-ui/react-label @radix-ui/react-popover @radix-ui/react-select
npm install @radix-ui/react-separator @radix-ui/react-slot @radix-ui/react-switch
npm install @radix-ui/react-tabs @radix-ui/react-toast

# Forms
npm install react-hook-form @hookform/resolvers

# Utilities
npm install class-variance-authority clsx tailwind-merge lucide-react date-fns sonner
npm install next-themes recharts

# Dev dependencies
npm install -D prisma @types/bcryptjs @types/node @types/react @types/react-dom
npm install -D @tailwindcss/typography typescript
```

### Step 3: Setup Prisma

```bash
# Initialize Prisma
npx prisma init

# File prisma/schema.prisma sudah saya buatkan (gunakan prisma-schema.prisma)
# Copy isi file tersebut ke prisma/schema.prisma
```

### Step 4: Setup Database

```bash
# Edit .env file
DATABASE_URL="postgresql://username:password@localhost:5432/azure_bloom"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="generate-secret-key-here"

# Generate secret key untuk NEXTAUTH_SECRET:
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"

# Push schema ke database
npx prisma db push

# Generate Prisma Client
npx prisma generate
```

### Step 5: Copy Files dari Yang Sudah Saya Buatkan

```bash
# Struktur file yang perlu dibuat:
# 1. Copy prisma-schema.prisma → prisma/schema.prisma
# 2. Copy lib-prisma.ts → lib/prisma.ts
# 3. Copy lib-auth.ts → lib/auth.ts
# 4. Copy middleware.ts → middleware.ts (root folder)
# 5. Copy types-next-auth.d.ts → types/next-auth.d.ts
# 6. Copy .env.example → .env (edit dengan credentials Anda)
# 7. Copy package.json → merge dengan package.json Anda
# 8. Copy prisma-seed.ts → prisma/seed.ts
```

### Step 6: Seed Database

```bash
# Install tsx untuk menjalankan TypeScript seed file
npm install -D tsx

# Run seed
npx prisma db seed
```

Sekarang Anda punya:
- ✅ Admin user: admin@azurebloom.com / admin123
- ✅ Seller user: seller@azurebloom.com / seller123
- ✅ Buyer user: buyer@azurebloom.com / buyer123
- ✅ Sample categories
- ✅ Sample products

---

## Phase 2: Setup Authentication (Hari 3)

### Step 1: Create Auth Route

```bash
# Buat folder structure
mkdir -p app/api/auth/[...nextauth]

# Buat file route.ts
```

```typescript
// app/api/auth/[...nextauth]/route.ts
import NextAuth from "next-auth"
import { authOptions } from "@/lib/auth"

const handler = NextAuth(authOptions)

export { handler as GET, handler as POST }
```

### Step 2: Create Auth Provider

```typescript
// app/providers.tsx
'use client'

import { SessionProvider } from 'next-auth/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ThemeProvider } from 'next-themes'
import { Toaster } from 'sonner'
import { useState } from 'react'

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient())

  return (
    <SessionProvider>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          {children}
          <Toaster />
        </ThemeProvider>
      </QueryClientProvider>
    </SessionProvider>
  )
}
```

### Step 3: Update Root Layout

```typescript
// app/layout.tsx
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { Providers } from "./providers"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Azure Bloom - E-commerce Marketplace",
  description: "Your trusted online marketplace",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
```

---

## Phase 3: Migrate Components (Hari 4-5)

### Step 1: Copy UI Components

```bash
# Copy semua shadcn components dari project lama
cp -r ../azure-bloom-ui-main/src/components/ui ./components/ui

# Update imports di setiap file:
# Dari: '@/lib/utils'
# Ke: '@/lib/utils' (pastikan file utils.ts ada)
```

### Step 2: Create Utils File

```typescript
// lib/utils.ts
import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatPrice(price: number | string) {
  const numPrice = typeof price === 'string' ? parseFloat(price) : price
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(numPrice)
}

export function formatDate(date: string | Date) {
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'long',
  }).format(new Date(date))
}
```

### Step 3: Migrate Custom Components

Migrate satu per satu dari `src/components` di project lama:

```bash
# Contoh struktur yang perlu dibuat:
components/
├── ui/              # shadcn components (sudah di-copy)
├── layout/
│   ├── Header.tsx
│   ├── Footer.tsx
│   └── Navbar.tsx
├── products/
│   ├── ProductCard.tsx
│   ├── ProductGrid.tsx
│   └── ProductFilter.tsx
├── cart/
│   └── CartItem.tsx
└── ...
```

**PENTING**: Update semua import:
- `@/integrations/supabase/client` → panggil API routes
- `supabase.from('table')` → `fetch('/api/endpoint')`

---

## Phase 4: Create API Routes (Hari 6-8)

Saya sudah buatkan contoh API routes:
1. `api-products-route.ts` → `app/api/products/route.ts`
2. `api-products-id-route.ts` → `app/api/products/[id]/route.ts`
3. `api-cart-route.ts` → `app/api/cart/route.ts`
4. `api-orders-route.ts` → `app/api/orders/route.ts`

### Step 1: Buat Struktur Folder API

```bash
mkdir -p app/api/auth/[...nextauth]
mkdir -p app/api/products/[id]
mkdir -p app/api/cart/[id]
mkdir -p app/api/orders/[id]
mkdir -p app/api/profile
mkdir -p app/api/addresses/[id]
mkdir -p app/api/categories
mkdir -p app/api/reviews
mkdir -p app/api/payment-methods
mkdir -p app/api/upload
```

### Step 2: Copy & Adjust API Routes

Copy file-file yang sudah saya buatkan dan sesuaikan dengan kebutuhan.

---

## Phase 5: Create Pages (Hari 9-12)

### Landing Page
```typescript
// app/page.tsx
import { ProductGrid } from '@/components/products/ProductGrid'
import { CategoryList } from '@/components/categories/CategoryList'

export default async function HomePage() {
  return (
    <main>
      <CategoryList />
      <ProductGrid />
    </main>
  )
}
```

### Auth Pages
```bash
# Create auth pages
mkdir -p app/(auth)/login
mkdir -p app/(auth)/signup

# Copy & adapt Login.tsx dan Signup.tsx dari project lama
```

### Product Pages
```bash
mkdir -p app/(shop)/products/[id]

# Create product listing & detail pages
```

### Dashboard Pages
```bash
mkdir -p app/(dashboard)/cart
mkdir -p app/(dashboard)/orders
mkdir -p app/(dashboard)/profile
mkdir -p app/(dashboard)/addresses

# Migrate pages dari project lama
```

---

## Phase 6: Update Hooks (Hari 13-14)

Migrate hooks dari `src/hooks` dan update untuk menggunakan fetch API:

### Contoh: useProducts Hook

```typescript
// hooks/useProducts.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

export function useProducts(filters?: {
  categoryId?: string
  search?: string
  sortBy?: string
}) {
  return useQuery({
    queryKey: ['products', filters],
    queryFn: async () => {
      const params = new URLSearchParams()
      if (filters?.categoryId) params.set('categoryId', filters.categoryId)
      if (filters?.search) params.set('search', filters.search)
      if (filters?.sortBy) params.set('sortBy', filters.sortBy)

      const res = await fetch(`/api/products?${params}`)
      if (!res.ok) throw new Error('Failed to fetch products')
      const data = await res.json()
      return data.products
    }
  })
}

export function useCreateProduct() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: any) => {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      })
      if (!res.ok) throw new Error('Failed to create product')
      return res.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] })
      toast.success('Product created successfully!')
    },
    onError: (error: Error) => {
      toast.error(error.message)
    }
  })
}
```

---

## Phase 7: File Upload Setup (Hari 15)

### Option A: Vercel Blob (Recommended jika deploy di Vercel)

```bash
npm install @vercel/blob
```

```typescript
// app/api/upload/route.ts
import { put } from '@vercel/blob'
import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function POST(request: Request) {
  const session = await getServerSession(authOptions)
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const formData = await request.formData()
  const file = formData.get('file') as File

  if (!file) {
    return NextResponse.json({ error: 'No file provided' }, { status: 400 })
  }

  const blob = await put(file.name, file, {
    access: 'public',
  })

  return NextResponse.json({ url: blob.url })
}
```

### Option B: Cloudinary

```bash
npm install cloudinary
```

```typescript
// lib/cloudinary.ts
import { v2 as cloudinary } from 'cloudinary'

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

export { cloudinary }
```

---

## Phase 8: Testing & Debugging (Hari 16-18)

### Step 1: Test Authentication
```bash
# Run dev server
npm run dev

# Test:
1. ✅ Register baru user
2. ✅ Login dengan user yang sudah ada
3. ✅ Logout
4. ✅ Session persistence
```

### Step 2: Test CRUD Operations
```bash
# Test untuk setiap fitur:
1. ✅ Products (Create, Read, Update, Delete)
2. ✅ Cart (Add, Update quantity, Remove)
3. ✅ Orders (Checkout, View orders)
4. ✅ Profile (Update profile, Upload avatar)
5. ✅ Addresses (CRUD)
```

### Step 3: Test Authorization
```bash
# Test role-based access:
1. ✅ Buyer can't access seller routes
2. ✅ Seller can manage own products
3. ✅ Admin can access admin dashboard
```

---

## Phase 9: Deployment (Hari 19-20)

### Persiapan

```bash
# Build locally untuk test
npm run build

# Jika ada error, fix dulu
```

### Deploy ke Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel

# Production deployment
vercel --prod
```

### Setup Database Production

Gunakan salah satu:
1. **Neon** (Recommended - Serverless Postgres)
   - https://neon.tech
   - Free tier available
   - Auto-scaling

2. **Supabase** (Database only)
   - https://supabase.com
   - Gunakan hanya PostgreSQL-nya
   - Jangan pakai Supabase client

3. **Railway**
   - https://railway.app
   - Database + hosting

### Update Environment Variables di Vercel

```bash
# Di Vercel dashboard, tambahkan:
DATABASE_URL="postgresql://..."
NEXTAUTH_URL="https://your-domain.vercel.app"
NEXTAUTH_SECRET="your-production-secret"
BLOB_READ_WRITE_TOKEN="..."
# ... dll
```

### Run Migration di Production

```bash
# Dari local machine
DATABASE_URL="your-production-db-url" npx prisma db push

# Atau gunakan migration
DATABASE_URL="your-production-db-url" npx prisma migrate deploy
```

---

## Checklist Migrasi

### Setup ✅
- [ ] Next.js project initialized
- [ ] Dependencies installed
- [ ] Prisma configured
- [ ] Database connected
- [ ] Seed data created

### Authentication ✅
- [ ] NextAuth configured
- [ ] Login page
- [ ] Signup page
- [ ] Session management
- [ ] Protected routes

### API Routes ✅
- [ ] Products API
- [ ] Cart API
- [ ] Orders API
- [ ] Profile API
- [ ] Addresses API
- [ ] Categories API
- [ ] Reviews API

### Pages ✅
- [ ] Home page
- [ ] Products listing
- [ ] Product detail
- [ ] Cart page
- [ ] Checkout page
- [ ] Orders page
- [ ] Profile page

### Features ✅
- [ ] File upload working
- [ ] Payment integration (if needed)
- [ ] Email notifications (if needed)
- [ ] Search functionality
- [ ] Filtering & sorting

### Testing ✅
- [ ] All CRUD operations
- [ ] Authentication flow
- [ ] Authorization/permissions
- [ ] Error handling
- [ ] Loading states

### Deployment ✅
- [ ] Production build success
- [ ] Database migration deployed
- [ ] Environment variables set
- [ ] App deployed
- [ ] DNS configured (if custom domain)

---

## Tips & Best Practices

1. **Jangan rush** - Migrate satu fitur pada satu waktu
2. **Test setiap perubahan** - Jangan lanjut kalau ada bug
3. **Gunakan TypeScript** - Type safety mencegah banyak error
4. **Git commit often** - Biar bisa rollback kalau ada masalah
5. **Keep old project** - Sebagai reference
6. **Read error messages** - Prisma dan Next.js error messages sangat helpful

---

## Troubleshooting

### Error: Prisma Client tidak tergenerate
```bash
npx prisma generate
```

### Error: Database connection failed
```bash
# Check .env file
# Pastikan DATABASE_URL benar
# Test connection:
npx prisma db push
```

### Error: NextAuth session undefined
```bash
# Pastikan NEXTAUTH_SECRET sudah di-set
# Pastikan SessionProvider di-wrap di root layout
```

### Error: API route 404
```bash
# Check folder structure
# app/api/[route]/route.ts (bukan index.ts)
```

---

Selesai! Dengan mengikuti guide ini step-by-step, migrasi Anda akan berjalan smooth. Good luck! 🚀
