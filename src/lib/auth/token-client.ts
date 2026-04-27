import { apiClient } from '@/lib/api/axios'
import { useAuthStore } from '@/lib/stores/auth.store'
import { AUTH_LOGIN } from '@/lib/api/endpoints'
import { mockLogin, isMockMode } from '@/lib/mock-data'
import { env } from '@/lib/env'
import type { IAuthClient, LoginCredentials, AuthResult, AuthUser } from '@/lib/auth/types'

interface LoginResponseData {
  accessToken: string
  refreshToken: string
  user: AuthUser
}

export class TokenAuthClient implements IAuthClient {
  async login(credentials: LoginCredentials): Promise<AuthResult> {
    try {
      // Use mock data if enabled
      if (env.USE_MOCK_DATA === 'true' || isMockMode()) {
        const result = await mockLogin(credentials)
        
        if (result.ok && result.accessToken && result.refreshToken && result.user) {
          useAuthStore.getState().setToken(result.accessToken)
          useAuthStore.getState().setRefreshToken(result.refreshToken)
          useAuthStore.getState().setUser(result.user)

          // Write auth-token cookie for middleware to read
          if (typeof document !== 'undefined') {
            document.cookie = `auth-token=${result.accessToken}; path=/; SameSite=Strict`
          }
        }
        
        return result
      }

      // Real backend API call
      const data = await apiClient.post<LoginResponseData>(AUTH_LOGIN, {
        email: credentials.email,
        password: credentials.password,
      })

      const { accessToken, refreshToken, user } = data

      useAuthStore.getState().setToken(accessToken)
      useAuthStore.getState().setRefreshToken(refreshToken)
      useAuthStore.getState().setUser(user)

      // Write auth-token cookie for middleware to read
      if (typeof document !== 'undefined') {
        document.cookie = `auth-token=${accessToken}; path=/; SameSite=Strict`
      }

      return { ok: true, user }
    } catch (error: unknown) {
      const message =
        error && typeof error === 'object' && 'message' in error
          ? String((error as { message: unknown }).message)
          : 'Login failed'
      return { ok: false, error: message }
    }
  }

  async logout(): Promise<void> {
    useAuthStore.getState().reset()
    if (typeof document !== 'undefined') {
      document.cookie = 'auth-token=; path=/; SameSite=Strict; max-age=0'
    }
  }

  async getUser(): Promise<AuthUser | null> {
    return useAuthStore.getState().user
  }

  getToken(): string | null {
    return useAuthStore.getState().token
  }

  isAuthenticated(): boolean {
    return useAuthStore.getState().isAuthenticated
  }
}
