import { create } from 'zustand'
import type { AuthUser } from '@/lib/auth/types'

interface AuthState {
  user: AuthUser | null
  token: string | null
  refreshToken: string | null
  isLoading: boolean
  isAuthenticated: boolean
}

interface AuthActions {
  setUser(user: AuthUser | null): void
  setToken(token: string | null): void
  setRefreshToken(token: string | null): void
  setLoading(loading: boolean): void
  reset(): void
}

type AuthStore = AuthState & AuthActions

const initialState: AuthState = {
  user: null,
  token: null,
  refreshToken: null,
  isLoading: false,
  isAuthenticated: false,
}

export const useAuthStore = create<AuthStore>((set) => ({
  ...initialState,

  setUser(user) {
    set({ user, isAuthenticated: user !== null })
  },

  setToken(token) {
    set({ token })
  },

  setRefreshToken(token) {
    set({ refreshToken: token })
  },

  setLoading(loading) {
    set({ isLoading: loading })
  },

  reset() {
    set({ ...initialState })
  },
}))
