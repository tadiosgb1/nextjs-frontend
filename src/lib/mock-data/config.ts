/**
 * Mock Data Configuration
 * 
 * This file contains all mock data used when USE_MOCK_DATA=true
 * You can customize these values to match your testing needs.
 */

import type { AuthUser } from '@/lib/auth/types'

/**
 * Mock Users Database
 * 
 * These users can be used to test authentication.
 * Email and password combinations that will work in mock mode.
 */
export const MOCK_USERS: Array<{
  id: string
  email: string
  password: string // In real app, this would be hashed
  name: string
  role: 'admin' | 'user' | 'moderator'
  avatar?: string
}> = [
  {
    id: '1',
    email: 'admin@example.com',
    password: 'admin123',
    name: 'Admin User',
    role: 'admin',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin',
  },
  {
    id: '2',
    email: 'user@example.com',
    password: 'user123',
    name: 'John Doe',
    role: 'user',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=john',
  },
  {
    id: '3',
    email: 'moderator@example.com',
    password: 'moderator123',
    name: 'Jane Smith',
    role: 'moderator',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=jane',
  },
  {
    id: '4',
    email: 'test@test.com',
    password: 'test123',
    name: 'Test User',
    role: 'user',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=test',
  },
]

/**
 * Mock API Response Delay (in milliseconds)
 * 
 * Simulates network latency for more realistic testing.
 * Set to 0 for instant responses.
 */
export const MOCK_DELAY = 500

/**
 * Mock Token Configuration
 */
export const MOCK_TOKEN_CONFIG = {
  // Token expiration time in seconds (default: 1 hour)
  expiresIn: 3600,
  // Refresh token expiration in seconds (default: 7 days)
  refreshExpiresIn: 604800,
  // Mock JWT secret (only used in mock mode)
  secret: 'mock-jwt-secret-for-testing-only',
}

/**
 * Mock Session Configuration
 */
export const MOCK_SESSION_CONFIG = {
  // Session expiration time in seconds (default: 1 day)
  maxAge: 86400,
  // Update session age in seconds (default: 1 hour)
  updateAge: 3600,
}

/**
 * Helper function to find a mock user by credentials
 */
export function findMockUser(email: string, password: string): AuthUser | null {
  const user = MOCK_USERS.find(
    (u) => u.email === email && u.password === password
  )
  
  if (!user) return null
  
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    avatar: user.avatar,
  }
}

/**
 * Helper function to check if mock mode is enabled
 */
export function isMockMode(): boolean {
  return process.env.USE_MOCK_DATA === 'true'
}

/**
 * Helper to simulate API delay
 */
export async function mockDelay(): Promise<void> {
  if (MOCK_DELAY > 0) {
    await new Promise((resolve) => setTimeout(resolve, MOCK_DELAY))
  }
}
