// prisma/seed.ts
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('Start seeding...')

  // Create categories
  const categories = [
    { name: 'Electronics', icon: 'Smartphone' },
    { name: 'Fashion', icon: 'Shirt' },
    { name: 'Home & Living', icon: 'Home' },
    { name: 'Beauty & Health', icon: 'Heart' },
    { name: 'Sports', icon: 'Dumbbell' },
    { name: 'Books', icon: 'BookOpen' },
    { name: 'Food & Beverages', icon: 'Coffee' },
    { name: 'Automotive', icon: 'Car' },
  ]

  console.log('Creating categories...')
  for (const category of categories) {
    await prisma.category.upsert({
      where: { name: category.name },
      update: {},
      create: category,
    })
  }

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 10)
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@azurebloom.com' },
    update: {},
    create: {
      email: 'admin@azurebloom.com',
      password: adminPassword,
      profile: {
        create: {
          email: 'admin@azurebloom.com',
          name: 'Admin User',
          phone: '+62812345678'
        }
      },
      roles: {
        create: [
          { role: 'admin' },
          { role: 'seller' },
          { role: 'buyer' }
        ]
      },
      notificationSettings: {
        create: {}
      }
    },
  })

  console.log('Admin user created:', adminUser.email)

  // Create seller user
  const sellerPassword = await bcrypt.hash('seller123', 10)
  const sellerUser = await prisma.user.upsert({
    where: { email: 'seller@azurebloom.com' },
    update: {},
    create: {
      email: 'seller@azurebloom.com',
      password: sellerPassword,
      profile: {
        create: {
          email: 'seller@azurebloom.com',
          name: 'Seller Store',
          phone: '+62812345679'
        }
      },
      roles: {
        create: [
          { role: 'seller' },
          { role: 'buyer' }
        ]
      },
      notificationSettings: {
        create: {}
      }
    },
  })

  console.log('Seller user created:', sellerUser.email)

  // Create buyer user
  const buyerPassword = await bcrypt.hash('buyer123', 10)
  const buyerUser = await prisma.user.upsert({
    where: { email: 'buyer@azurebloom.com' },
    update: {},
    create: {
      email: 'buyer@azurebloom.com',
      password: buyerPassword,
      profile: {
        create: {
          email: 'buyer@azurebloom.com',
          name: 'John Buyer',
          phone: '+62812345680'
        }
      },
      roles: {
        create: {
          role: 'buyer'
        }
      },
      notificationSettings: {
        create: {}
      },
      addresses: {
        create: {
          label: 'Home',
          recipientName: 'John Buyer',
          phone: '+62812345680',
          addressLine: 'Jl. Contoh No. 123',
          city: 'Jakarta',
          province: 'DKI Jakarta',
          postalCode: '12345',
          isDefault: true
        }
      }
    },
  })

  console.log('Buyer user created:', buyerUser.email)

  // Create sample products
  const electronicsCategory = await prisma.category.findFirst({
    where: { name: 'Electronics' }
  })

  if (electronicsCategory) {
    const sampleProducts = [
      {
        name: 'Wireless Headphones',
        description: 'High-quality wireless headphones with noise cancellation',
        price: 299000,
        originalPrice: 399000,
        stock: 50,
        images: ['https://placehold.co/600x400/png'],
        categoryId: electronicsCategory.id,
        sellerId: sellerUser.id,
        isActive: true
      },
      {
        name: 'Smart Watch',
        description: 'Feature-rich smartwatch with health tracking',
        price: 1299000,
        originalPrice: 1599000,
        stock: 30,
        images: ['https://placehold.co/600x400/png'],
        categoryId: electronicsCategory.id,
        sellerId: sellerUser.id,
        isActive: true
      },
      {
        name: 'Bluetooth Speaker',
        description: 'Portable bluetooth speaker with powerful sound',
        price: 499000,
        stock: 100,
        images: ['https://placehold.co/600x400/png'],
        categoryId: electronicsCategory.id,
        sellerId: sellerUser.id,
        isActive: true
      }
    ]

    console.log('Creating sample products...')
    for (const product of sampleProducts) {
      await prisma.product.create({
        data: product
      })
    }
  }

  console.log('Seeding finished.')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
