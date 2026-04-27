import { env } from '@/lib/env'
import { SessionAuthClient } from '@/lib/auth/session-client'
import { TokenAuthClient } from '@/lib/auth/token-client'
import type { IAuthClient } from '@/lib/auth/types'

let _client: IAuthClient | null = null

/**
 * Auth Strategy Factory - Returns the appropriate auth client based on AUTH_STRATEGY env var.
 * 
 * **Strategy Switching:**
 * - When AUTH_STRATEGY=session → Returns SessionAuthClient (NextAuth.js-based)
 * - When AUTH_STRATEGY=token → Returns TokenAuthClient (localStorage + cookie-based)
 * 
 * **How to Switch:**
 * 1. Change AUTH_STRATEGY in .env.local to either "session" or "token"
 * 2. If switching to "session", ensure NEXTAUTH_SECRET is set (≥32 chars)
 * 3. Restart the dev server - no code changes required!
 * 
 * The factory returns a singleton instance that satisfies the IAuthClient interface,
 * ensuring all auth operations work identically regardless of the underlying strategy.
 * 
 * @returns {IAuthClient} Singleton auth client instance
 */
export function getAuthClient(): IAuthClient {
  if (!_client) {
    _client =
      env.AUTH_STRATEGY === 'token'
        ? new TokenAuthClient()
        : new SessionAuthClient()
  }
  return _client
}
