'use client'

import { useSession } from 'next-auth/react'
import { useAuthStore } from '@/lib/stores/auth.store'
import type { AuthUser } from '@/lib/auth/types'

const AUTH_STRATEGY = process.env.NEXT_PUBLIC_AUTH_STRATEGY ?? 'session'

export function useCurrentUser(): AuthUser | null {
  const { data: session } = useSession()
  const storeUser = useAuthStore((s) => s.user)

  if (AUTH_STRATEGY === 'token') {
    return storeUser
  }

  return (session?.user as AuthUser) ?? null
}
