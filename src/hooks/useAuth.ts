'use client'

import { useSession } from 'next-auth/react'
import { useAuthStore } from '@/lib/stores/auth.store'
import { getAuthClient } from '@/lib/auth/client'
import type { AuthUser, LoginCredentials } from '@/lib/auth/types'

const AUTH_STRATEGY = process.env.NEXT_PUBLIC_AUTH_STRATEGY ?? 'session'

export interface UseAuthReturn {
  user: AuthUser | null
  isAuthenticated: boolean
  isLoading: boolean
  login(credentials: LoginCredentials): Promise<{ ok: boolean; error?: string }>
  logout(): Promise<void>
}

export function useAuth(): UseAuthReturn {
  // Always call both hooks (rules of hooks — no conditional hook calls)
  const { data: session, status } = useSession()
  const storeUser = useAuthStore((s) => s.user)
  const storeIsAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const storeIsLoading = useAuthStore((s) => s.isLoading)

  const client = getAuthClient()

  async function login(credentials: LoginCredentials) {
    const result = await client.login(credentials)
    if (result.ok) return { ok: true }
    return { ok: false, error: result.error }
  }

  async function logout() {
    await client.logout()
  }

  if (AUTH_STRATEGY === 'token') {
    return {
      user: storeUser,
      isAuthenticated: storeIsAuthenticated,
      isLoading: storeIsLoading,
      login,
      logout,
    }
  }

  // session strategy
  return {
    user: (session?.user as AuthUser) ?? null,
    isAuthenticated: status === 'authenticated',
    isLoading: status === 'loading',
    login,
    logout,
  }
}
