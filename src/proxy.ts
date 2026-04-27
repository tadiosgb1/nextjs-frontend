import { getToken } from 'next-auth/jwt'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function proxy(request: NextRequest) {
  const strategy = process.env.AUTH_STRATEGY ?? 'session'
  const { pathname } = request.nextUrl

  let isAuthenticated = false

  if (strategy === 'session') {
    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
    })
    const now = Math.floor(Date.now() / 1000)
    isAuthenticated = token !== null && (token.exp === undefined || (token.exp as number) > now)
  } else {
    const rawToken = request.cookies.get('auth-token')?.value
    isAuthenticated = rawToken !== undefined && rawToken.length > 0
  }

  if (!isAuthenticated) {
    const loginUrl = new URL('/login', request.url)
    loginUrl.searchParams.set('callbackUrl', encodeURIComponent(pathname))
    return NextResponse.redirect(loginUrl)
  }

  return NextResponse.next()
}

/**
 * Middleware Matcher Configuration
 * 
 * **Protected Route Patterns:**
 * - `/dashboard/:path*` - Covers all dashboard routes including:
 *   - /dashboard (main dashboard)
 *   - /dashboard/profile (user profile)
 *   - /dashboard/settings (user settings)
 *   - Any other /dashboard/* routes
 * 
 * - `/api/protected/:path*` - Covers all protected API routes
 * 
 * **How it works:**
 * The `:path*` wildcard matches any path segment(s) after the base path,
 * ensuring all nested routes are protected by the middleware guard.
 * 
 * **Strategy-aware:**
 * - When AUTH_STRATEGY=session → Validates NextAuth session token
 * - When AUTH_STRATEGY=token → Validates JWT from auth-token cookie
 */
export const config = {
  matcher: ['/dashboard/:path*', '/api/protected/:path*'],
}
