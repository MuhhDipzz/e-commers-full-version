# Azure Bloom Next.js - Setup Guide

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Setup Database
```bash
# Copy environment file
cp .env.example .env

# Edit .env with your database credentials
# Then run:
npx prisma db push
npx prisma generate
npx prisma db seed
```

### 3. Create API Route Folders
```bash
# Run the setup script
chmod +x CREATE_API_ROUTES.sh
./CREATE_API_ROUTES.sh
```

### 4. Copy API Routes
Manually copy files from `docs/` folder:
- Copy `api-products-route.ts` → `app/api/products/route.ts`
- Copy `api-products-id-route.ts` → `app/api/products/[id]/route.ts`
- Copy `api-cart-route.ts` → `app/api/cart/route.ts`
- Copy `api-orders-route.ts` → `app/api/orders/route.ts`

### 5. Create Auth Route
```bash
mkdir -p app/api/auth/[...nextauth]
```

Create `app/api/auth/[...nextauth]/route.ts`:
```typescript
import NextAuth from "next-auth"
import { authOptions } from "@/lib/auth"

const handler = NextAuth(authOptions)
export { handler as GET, handler as POST }
```

### 6. Run Development Server
```bash
npm run dev
```

Visit http://localhost:3000

## 📋 Default Login Credentials

After seeding:
- **Admin**: admin@azurebloom.com / admin123
- **Seller**: seller@azurebloom.com / seller123
- **Buyer**: buyer@azurebloom.com / buyer123

## 📚 Documentation

Full documentation available in `docs/` folder:
- `README.md` - Package overview
- `azure-bloom-backend-requirements.md` - Complete backend specs
- `MIGRATION-GUIDE.md` - Step-by-step migration guide

## 🛠️ Next Steps

1. ✅ Read `docs/MIGRATION-GUIDE.md` for complete setup
2. ✅ Create remaining API routes (see docs for examples)
3. ✅ Copy UI components from old project
4. ✅ Test all features
5. ✅ Deploy to production

## ⚠️ Important Notes

- Folder names with brackets `[id]` must be created manually or via script
- All API route templates are in the `docs/` folder
- Follow the MIGRATION-GUIDE.md for complete instructions
