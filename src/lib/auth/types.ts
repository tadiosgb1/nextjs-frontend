export type UserRole = 'admin' | 'user' | 'viewer'

export type AuthUser = {
  id: string
  name: string
  email: string
  role: UserRole
  avatar?: string
}

export type LoginCredentials = {
  email: string
  password: string
}

export type AuthResult =
  | { ok: true; user: AuthUser }
  | { ok: false; error: string }

export interface IAuthClient {
  login(credentials: LoginCredentials): Promise<AuthResult>
  logout(): Promise<void>
  getUser(): Promise<AuthUser | null>
  getToken(): string | null
  isAuthenticated(): boolean
}
