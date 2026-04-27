/**
 * Mock Authentication Service
 * 
 * Provides mock authentication methods when USE_MOCK_DATA=true
 * This simulates a real backend API for development and testing.
 */

import { 
  findMockUser, 
  isMockMode, 
  mockDelay, 
  MOCK_TOKEN_CONFIG,
  MOCK_USERS 
} from './config'
import type { AuthUser, AuthResult, LoginCredentials } from '@/lib/auth/types'

/**
 * Mock Login API
 * 
 * Simulates backend login endpoint.
 * Returns a mock user and tokens if credentials are valid.
 */
export async function mockLogin(
  credentials: LoginCredentials
): Promise<AuthResult> {
  if (!isMockMode()) {
    throw new Error('Mock mode is not enabled')
  }

  // Simulate network delay
  await mockDelay()

  // Find user by credentials
  const user = findMockUser(credentials.email, credentials.password)

  if (!user) {
    return {
      ok: false,
      error: 'Invalid email or password',
    }
  }

  // Generate mock tokens
  const accessToken = generateMockToken(user)
  const refreshToken = generateMockRefreshToken(user)

  return {
    ok: true,
    user,
    accessToken,
    refreshToken,
  }
}

/**
 * Mock Logout API
 * 
 * Simulates backend logout endpoint.
 */
export async function mockLogout(): Promise<void> {
  if (!isMockMode()) {
    throw new Error('Mock mode is not enabled')
  }

  // Simulate network delay
  await mockDelay()

  // In a real app, this would invalidate the token on the server
  return
}

/**
 * Mock Refresh Token API
 * 
 * Simulates backend token refresh endpoint.
 */
export async function mockRefreshToken(refreshToken: string): Promise<{
  accessToken: string
  refreshToken: string
} | null> {
  if (!isMockMode()) {
    throw new Error('Mock mode is not enabled')
  }

  // Simulate network delay
  await mockDelay()

  // In a real app, this would validate the refresh token
  // For mock, we just generate new tokens
  const user = decodeMockToken(refreshToken)
  
  if (!user) {
    return null
  }

  return {
    accessToken: generateMockToken(user),
    refreshToken: generateMockRefreshToken(user),
  }
}

/**
 * Mock Get User API
 * 
 * Simulates fetching current user from backend.
 */
export async function mockGetUser(accessToken: string): Promise<AuthUser | null> {
  if (!isMockMode()) {
    throw new Error('Mock mode is not enabled')
  }

  // Simulate network delay
  await mockDelay()

  // Decode token to get user
  return decodeMockToken(accessToken)
}

/**
 * Helper: Generate a mock JWT token
 * 
 * This is NOT a real JWT - it's just a base64 encoded JSON for testing.
 * In production, use a proper JWT library.
 */
function generateMockToken(user: AuthUser): string {
  const payload = {
    sub: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + MOCK_TOKEN_CONFIG.expiresIn,
  }
  
  // Simple base64 encoding (NOT secure - for mock only)
  return `mock.${Buffer.from(JSON.stringify(payload)).toString('base64')}.token`
}

/**
 * Helper: Generate a mock refresh token
 */
function generateMockRefreshToken(user: AuthUser): string {
  const payload = {
    sub: user.id,
    type: 'refresh',
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + MOCK_TOKEN_CONFIG.refreshExpiresIn,
  }
  
  return `mock_refresh.${Buffer.from(JSON.stringify(payload)).toString('base64')}.token`
}

/**
 * Helper: Decode a mock token
 */
function decodeMockToken(token: string): AuthUser | null {
  try {
    if (!token.startsWith('mock.') && !token.startsWith('mock_refresh.')) {
      return null
    }

    const parts = token.split('.')
    const payload = JSON.parse(Buffer.from(parts[1], 'base64').toString())

    // Check expiration
    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) {
      return null
    }

    // Find user by ID
    const user = MOCK_USERS.find((u) => u.id === payload.sub)
    
    if (!user) return null

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      avatar: user.avatar,
    }
  } catch {
    return null
  }
}

/**
 * Mock Validate Session API
 * 
 * Simulates validating a session token (for NextAuth).
 */
export async function mockValidateSession(sessionToken: string): Promise<AuthUser | null> {
  if (!isMockMode()) {
    throw new Error('Mock mode is not enabled')
  }

  // Simulate network delay
  await mockDelay()

  // Decode and validate
  return decodeMockToken(sessionToken)
}
