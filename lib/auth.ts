// lib/auth.ts
import { NextAuthOptions } from "next-auth"
import { PrismaAdapter } from "@auth/prisma-adapter"
import CredentialsProvider from "next-auth/providers/credentials"
import GoogleProvider from "next-auth/providers/google"
import bcrypt from "bcryptjs"
import { prisma } from "@/lib/prisma"

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Invalid credentials")
        }

        const user = await prisma.user.findUnique({
          where: {
            email: credentials.email
          },
          include: {
            profile: true,
            roles: true
          }
        })

        if (!user || !user?.password) {
          throw new Error("Invalid credentials")
        }

        const isCorrectPassword = await bcrypt.compare(
          credentials.password,
          user.password
        )

        if (!isCorrectPassword) {
          throw new Error("Invalid credentials")
        }

        return {
          id: user.id,
          email: user.email,
          name: user.profile?.name || user.email,
          image: user.profile?.avatarUrl || null,
          role: user.roles[0]?.role || 'buyer'
        }
      }
    })
  ],
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id
        token.role = user.role
      }

      // Handle session update
      if (trigger === "update" && session) {
        token.name = session.name
        token.picture = session.image
      }

      return token
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id as string
        session.user.role = token.role as string
      }
      return session
    }
  },
  events: {
    async createUser({ user }) {
      // Create default profile
      await prisma.profile.create({
        data: {
          userId: user.id,
          email: user.email!,
          name: user.name || user.email!,
        }
      })

      // Assign default buyer role
      await prisma.userRole.create({
        data: {
          userId: user.id,
          role: 'buyer'
        }
      })

      // Create default notification settings
      await prisma.notificationSettings.create({
        data: {
          userId: user.id
        }
      })
    }
  },
  pages: {
    signIn: '/login',
    error: '/login',
  },
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  secret: process.env.NEXTAUTH_SECRET,
  debug: process.env.NODE_ENV === "development",
}

// Helper function to get user role
export async function getUserRole(userId: string) {
  const userRole = await prisma.userRole.findFirst({
    where: { userId },
    select: { role: true }
  })
  return userRole?.role || 'buyer'
}

// Helper function to check if user has role
export async function hasRole(userId: string, role: string) {
  const userRole = await prisma.userRole.findFirst({
    where: {
      userId,
      role: role as any
    }
  })
  return !!userRole
}
