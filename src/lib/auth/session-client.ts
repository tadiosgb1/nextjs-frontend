import { signIn, signOut, getSession } from 'next-auth/react'
import type { IAuthClient, LoginCredentials, AuthResult, AuthUser } from '@/lib/auth/types'

export class SessionAuthClient implements IAuthClient {
  async login(credentials: LoginCredentials): Promise<AuthResult> {
    const result = await signIn('credentials', {
      email: credentials.email,
      password: credentials.password,
      redirect: false,
    })

    if (!result || !result.ok || result.error) {
      return { ok: false, error: result?.error ?? 'Login failed' }
    }

    const session = await getSession()
    if (!session?.user) {
      return { ok: false, error: 'Failed to retrieve session' }
    }

    return { ok: true, user: session.user as AuthUser }
  }

  async logout(): Promise<void> {
    await signOut({ redirect: false })
  }

  async getUser(): Promise<AuthUser | null> {
    const session = await getSession()
    if (!session?.user) return null
    return session.user as AuthUser
  }

  getToken(): string | null {
    return null
  }

  isAuthenticated(): boolean {
    // Synchronous check is not possible with session strategy;
    // callers should use getUser() for async checks.
    // This returns false as a safe default — use getUser() for reliable checks.
    return false
  }
}
