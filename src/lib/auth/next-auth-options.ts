import { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import { env } from '@/lib/env'
import { AUTH_LOGIN, AUTH_REFRESH } from '@/lib/api/endpoints'
import { mockLogin, mockRefreshToken, isMockMode } from '@/lib/mock-data'
import type { AuthUser } from '@/lib/auth/types'

const TOKEN_LIFETIME_SECONDS = 60 * 60 // 1 hour

interface LoginResponse {
  user: AuthUser
  accessToken: string
  refreshToken: string
}

async function refreshAccessToken(refreshToken: string) {
  try {
    // Use mock data if enabled
    if (env.USE_MOCK_DATA === 'true' || isMockMode()) {
      const result = await mockRefreshToken(refreshToken)
      
      if (!result) {
        throw new Error('Refresh failed')
      }
      
      return {
        accessToken: result.accessToken,
        error: null,
      }
    }

    // Real backend API call
    const response = await fetch(`${env.NEXT_PUBLIC_API_URL}${AUTH_REFRESH}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    })

    if (!response.ok) {
      throw new Error('Refresh failed')
    }

    const data = await response.json()
    return {
      accessToken: data.data?.accessToken ?? data.accessToken,
      error: null,
    }
  } catch {
    return {
      accessToken: null,
      error: 'RefreshAccessTokenError',
    }
  }
}

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null
        }

        try {
          // Use mock data if enabled
          if (env.USE_MOCK_DATA === 'true' || isMockMode()) {
            const result = await mockLogin({
              email: credentials.email,
              password: credentials.password,
            })

            if (!result.ok || !result.user || !result.accessToken) {
              return null
            }

            return {
              id: result.user.id,
              name: result.user.name,
              email: result.user.email,
              role: result.user.role,
              avatar: result.user.avatar,
              accessToken: result.accessToken,
              refreshToken: result.refreshToken,
            }
          }

          // Real backend API call
          const response = await fetch(
            `${env.NEXT_PUBLIC_API_URL}${AUTH_LOGIN}`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                email: credentials.email,
                password: credentials.password,
              }),
            }
          )

          if (!response.ok) {
            return null
          }

          const body = await response.json()
          const data: LoginResponse = body.data ?? body

          return {
            id: data.user.id,
            name: data.user.name,
            email: data.user.email,
            role: data.user.role,
            avatar: data.user.avatar,
            accessToken: data.accessToken,
            refreshToken: data.refreshToken,
          }
        } catch {
          return null
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, account }) {
      // First sign-in: populate token from backend response
      if (user && account) {
        return {
          ...token,
          accessToken: (user as any).accessToken,
          refreshToken: (user as any).refreshToken,
          accessTokenExpires: Date.now() + TOKEN_LIFETIME_SECONDS * 1000,
          user: {
            id: user.id ?? '',
            name: user.name ?? '',
            email: user.email ?? '',
            role: (user as any).role ?? 'user',
            avatar: (user as any).avatar,
          },
        }
      }

      // Token still valid
      if (Date.now() < (token.accessTokenExpires ?? 0)) {
        return token
      }

      // Token expired: attempt refresh
      const refreshed = await refreshAccessToken(token.refreshToken)

      if (refreshed.error) {
        return {
          ...token,
          error: 'RefreshAccessTokenError',
        }
      }

      return {
        ...token,
        accessToken: refreshed.accessToken!,
        accessTokenExpires: Date.now() + TOKEN_LIFETIME_SECONDS * 1000,
      }
    },
    async session({ session, token }) {
      session.user = token.user
      session.accessToken = token.accessToken
      if (token.error) {
        session.error = token.error as 'RefreshAccessTokenError'
      }
      return session
    },
  },
  pages: {
    signIn: '/login',
  },
  secret: env.NEXTAUTH_SECRET,
}
