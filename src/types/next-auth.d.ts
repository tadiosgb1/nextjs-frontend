import type { AuthUser } from '@/lib/auth/types'

declare module 'next-auth' {
  interface Session {
    user: AuthUser
    accessToken: string
    error?: 'RefreshAccessTokenError'
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    accessToken: string
    refreshToken: string
    accessTokenExpires: number
    user: AuthUser
    error?: string
  }
}
