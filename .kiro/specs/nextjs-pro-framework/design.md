# Design Document: Next.js Pro Framework

## Overview

A professional, company-grade Next.js boilerplate built with TypeScript, Tailwind CSS, and a pluggable dual-authentication strategy (session-based via NextAuth.js or token-based via localStorage), switchable through a single environment variable. The framework ships with a polished public landing page and a protected dashboard, global state management via Zustand, and a folder structure designed to scale from startup to enterprise without refactoring.

The authentication layer is intentionally decoupled from the rest of the application: swapping `AUTH_STRATEGY=session` to `AUTH_STRATEGY=token` (or vice versa) in `.env` is the only change required when a backend team changes its auth mechanism. All protected routes, API calls, and store hydration automatically adapt to the active strategy.

The boilerplate follows Next.js App Router conventions (Next.js 14+), uses the `src/` directory layout, and enforces strict TypeScript throughout.

---

## Architecture

```mermaid
graph TD
    subgraph Public
        LP[Landing Page /]
    end

    subgraph Auth
        LG[Login Page /login]
        AP[Auth Provider\nNextAuth / Token]
    end

    subgraph Protected
        DB[Dashboard /dashboard]
        PR[Profile /dashboard/profile]
        ST[Settings /dashboard/settings]
    end

    subgraph Core
        MW[Middleware\nRoute Guard]
        AS[Auth Store\nZustand]
        UI[UI Store\nZustand]
        AC[Auth Client\nstrategy adapter]
    end

    subgraph API
        AR[/api/auth/...\nNextAuth Route]
        AX[Axios Instance\nwith interceptors]
    end

    LP --> LG
    LG --> AP
    AP --> AS
    AS --> AC
    AC -->|session| AR
    AC -->|token| AX
    MW --> DB
    MW --> PR
    MW --> ST
    DB --> UI
    DB --> AS
```

---

## Sequence Diagrams

### Session-Based Login Flow (`AUTH_STRATEGY=session`)

```mermaid
sequenceDiagram
    participant U as User
    participant LP as LoginPage
    participant AC as AuthClient
    participant NA as NextAuth
    participant BE as Backend API
    participant MW as Middleware
    participant DB as Dashboard

    U->>LP: submit credentials
    LP->>AC: login(email, password)
    AC->>NA: signIn("credentials", {email, password})
    NA->>BE: POST /auth/login
    BE-->>NA: { user, token }
    NA-->>AC: session cookie set
    AC-->>LP: { ok: true }
    LP->>MW: redirect /dashboard
    MW->>MW: getServerSession() → valid
    MW-->>DB: allow
```

### Token-Based Login Flow (`AUTH_STRATEGY=token`)

```mermaid
sequenceDiagram
    participant U as User
    participant LP as LoginPage
    participant AC as AuthClient
    participant AX as AxiosInstance
    participant BE as Backend API
    participant AS as AuthStore
    participant MW as Middleware
    participant DB as Dashboard

    U->>LP: submit credentials
    LP->>AC: login(email, password)
    AC->>AX: POST /auth/login
    AX->>BE: POST /auth/login
    BE-->>AX: { accessToken, refreshToken, user }
    AX-->>AC: response
    AC->>AS: setToken(accessToken)
    AC->>AS: setUser(user)
    AS->>localStorage: persist token
    AC-->>LP: { ok: true }
    LP->>MW: redirect /dashboard
    MW->>MW: read token cookie → valid
    MW-->>DB: allow
```

### Token Refresh Flow

```mermaid
sequenceDiagram
    participant AX as AxiosInstance
    participant BE as Backend API
    participant AS as AuthStore

    AX->>BE: GET /protected (expired token)
    BE-->>AX: 401 Unauthorized
    AX->>AX: interceptor catches 401
    AX->>BE: POST /auth/refresh {refreshToken}
    BE-->>AX: { accessToken }
    AX->>AS: setToken(newAccessToken)
    AX->>BE: GET /protected (retry with new token)
    BE-->>AX: 200 OK
```

---

## Components and Interfaces

### AuthClient (Strategy Adapter)

**Purpose**: Single interface for all auth operations; implementation swapped at runtime based on `AUTH_STRATEGY`.

**Interface**:
```typescript
interface IAuthClient {
  login(credentials: LoginCredentials): Promise<AuthResult>
  logout(): Promise<void>
  getUser(): Promise<AuthUser | null>
  getToken(): string | null
  isAuthenticated(): boolean
}

type LoginCredentials = {
  email: string
  password: string
}

type AuthUser = {
  id: string
  name: string
  email: string
  role: UserRole
  avatar?: string
}

type AuthResult =
  | { ok: true; user: AuthUser }
  | { ok: false; error: string }

type UserRole = 'admin' | 'user' | 'viewer'
```

**Implementations**:
- `SessionAuthClient` — delegates to `next-auth/react` (`signIn`, `signOut`, `getSession`)
- `TokenAuthClient` — delegates to Axios instance + Zustand store + localStorage

---

### AuthStore (Zustand)

**Purpose**: Client-side auth state; source of truth for token strategy; read-only mirror for session strategy.

**Interface**:
```typescript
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
```

---

### UIStore (Zustand)

**Purpose**: Global UI state — sidebar collapse, theme, notifications.

**Interface**:
```typescript
interface UIState {
  sidebarOpen: boolean
  theme: 'light' | 'dark' | 'system'
  notifications: Notification[]
}

interface UIActions {
  toggleSidebar(): void
  setSidebarOpen(open: boolean): void
  setTheme(theme: UIState['theme']): void
  addNotification(n: Omit<Notification, 'id'>): void
  removeNotification(id: string): void
}

type Notification = {
  id: string
  type: 'success' | 'error' | 'info' | 'warning'
  message: string
  duration?: number
}
```

---

### Middleware (Route Guard)

**Purpose**: Server-side route protection; reads session cookie or token cookie depending on strategy.

**Interface**:
```typescript
// middleware.ts (Next.js edge runtime)
function middleware(request: NextRequest): NextResponse | Promise<NextResponse>

const config = {
  matcher: ['/dashboard/:path*', '/api/protected/:path*']
}
```

---

### AxiosInstance

**Purpose**: Pre-configured HTTP client with auth header injection and 401 refresh interceptor.

**Interface**:
```typescript
interface ApiClient {
  get<T>(url: string, config?: AxiosRequestConfig): Promise<T>
  post<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T>
  put<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T>
  patch<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T>
  delete<T>(url: string, config?: AxiosRequestConfig): Promise<T>
}
```

---

## Data Models

### Environment Configuration

```typescript
// env.ts (validated with zod)
const envSchema = z.object({
  AUTH_STRATEGY: z.enum(['session', 'token']).default('session'),
  NEXTAUTH_SECRET: z.string().min(32).optional(),
  NEXTAUTH_URL: z.string().url().optional(),
  NEXT_PUBLIC_API_URL: z.string().url(),
  NEXT_PUBLIC_APP_NAME: z.string().default('ProApp'),
  NEXT_PUBLIC_APP_URL: z.string().url(),
})

type Env = z.infer<typeof envSchema>
```

**Validation Rules**:
- `NEXTAUTH_SECRET` required when `AUTH_STRATEGY=session`
- `NEXT_PUBLIC_API_URL` always required
- All `NEXT_PUBLIC_*` vars are safe to expose to the browser

---

### NextAuth Session Extension

```typescript
// types/next-auth.d.ts
declare module 'next-auth' {
  interface Session {
    user: AuthUser
    accessToken: string
    error?: 'RefreshAccessTokenError'
  }

  interface JWT {
    accessToken: string
    refreshToken: string
    accessTokenExpires: number
    user: AuthUser
    error?: string
  }
}
```

---

### API Response Envelope

```typescript
type ApiResponse<T> = {
  data: T
  message: string
  success: boolean
  pagination?: Pagination
}

type Pagination = {
  page: number
  limit: number
  total: number
  totalPages: number
}

type ApiError = {
  message: string
  code: string
  statusCode: number
  details?: Record<string, string[]>
}
```

---

## Algorithmic Pseudocode

### Auth Strategy Factory

```pascal
FUNCTION createAuthClient(): IAuthClient
  INPUT: AUTH_STRATEGY from environment
  OUTPUT: IAuthClient implementation

  BEGIN
    strategy ← process.env.AUTH_STRATEGY

    IF strategy = "token" THEN
      RETURN new TokenAuthClient()
    ELSE
      RETURN new SessionAuthClient()
    END IF
  END
END FUNCTION
```

**Preconditions:**
- `AUTH_STRATEGY` is a valid enum value (`session` | `token`)
- Environment has been validated at startup via Zod

**Postconditions:**
- Returns a fully initialised `IAuthClient` instance
- The returned client satisfies the `IAuthClient` interface contract

---

### Middleware Route Guard Algorithm

```pascal
ALGORITHM middlewareGuard(request)
  INPUT: request of type NextRequest
  OUTPUT: NextResponse (allow or redirect)

  BEGIN
    strategy ← env.AUTH_STRATEGY
    pathname ← request.nextUrl.pathname

    IF pathname NOT IN protectedRoutes THEN
      RETURN NextResponse.next()
    END IF

    IF strategy = "session" THEN
      token ← getToken({ req: request, secret: NEXTAUTH_SECRET })
      isValid ← token IS NOT NULL AND token.exp > now()
    ELSE
      rawToken ← request.cookies.get("auth-token")?.value
      isValid ← rawToken IS NOT NULL AND isJwtValid(rawToken)
    END IF

    IF NOT isValid THEN
      redirectUrl ← buildLoginUrl(request.url)
      RETURN NextResponse.redirect(redirectUrl)
    END IF

    RETURN NextResponse.next()
  END
END ALGORITHM
```

**Preconditions:**
- Middleware runs in Next.js Edge Runtime
- `AUTH_STRATEGY` is set and valid
- Protected route patterns are defined in `matcher` config

**Postconditions:**
- Unauthenticated requests to protected routes are redirected to `/login?callbackUrl=...`
- Authenticated requests pass through unchanged
- No session/token data is mutated

**Loop Invariants:** N/A (no loops; single-pass decision tree)

---

### Token Refresh Interceptor Algorithm

```pascal
ALGORITHM tokenRefreshInterceptor(error)
  INPUT: error of type AxiosError
  OUTPUT: retried AxiosResponse OR rejected Promise

  BEGIN
    originalRequest ← error.config

    IF error.response.status ≠ 401 THEN
      RETURN Promise.reject(error)
    END IF

    IF originalRequest._retry = true THEN
      authStore.reset()
      redirect("/login")
      RETURN Promise.reject(error)
    END IF

    originalRequest._retry ← true

    refreshToken ← authStore.getState().refreshToken

    IF refreshToken IS NULL THEN
      authStore.reset()
      redirect("/login")
      RETURN Promise.reject(error)
    END IF

    newToken ← AWAIT axiosInstance.post("/auth/refresh", { refreshToken })
    authStore.setToken(newToken.accessToken)
    originalRequest.headers["Authorization"] ← "Bearer " + newToken.accessToken

    RETURN axiosInstance(originalRequest)
  END
END ALGORITHM
```

**Preconditions:**
- `error` is an Axios response error (has `error.response`)
- `authStore` is initialised and accessible in module scope
- Refresh endpoint is available at `POST /auth/refresh`

**Postconditions:**
- On success: original request is retried with new token; store is updated
- On failure: store is reset, user is redirected to `/login`
- `_retry` flag prevents infinite refresh loops

**Loop Invariants:** N/A

---

### Session NextAuth Callbacks

```pascal
ALGORITHM jwtCallback(token, user, account)
  INPUT: token (JWT), user (on first sign-in), account (OAuth account)
  OUTPUT: enriched JWT

  BEGIN
    IF user IS NOT NULL THEN
      // First sign-in: populate token from backend response
      token.accessToken ← account.access_token OR user.accessToken
      token.refreshToken ← user.refreshToken
      token.accessTokenExpires ← now() + TOKEN_LIFETIME_SECONDS
      token.user ← mapToAuthUser(user)
      RETURN token
    END IF

    IF now() < token.accessTokenExpires THEN
      RETURN token  // Token still valid
    END IF

    // Token expired: attempt refresh
    refreshed ← AWAIT refreshAccessToken(token.refreshToken)

    IF refreshed.error IS NOT NULL THEN
      token.error ← "RefreshAccessTokenError"
      RETURN token
    END IF

    token.accessToken ← refreshed.accessToken
    token.accessTokenExpires ← now() + TOKEN_LIFETIME_SECONDS
    RETURN token
  END
END ALGORITHM
```

**Preconditions:**
- `AUTH_STRATEGY=session`
- Backend returns `accessToken` and `refreshToken` on login
- `TOKEN_LIFETIME_SECONDS` is configured

**Postconditions:**
- JWT always contains a valid (or error-flagged) `accessToken`
- Expired tokens are transparently refreshed
- `error` field signals client to force re-login

---

## Key Functions with Formal Specifications

### `createAuthClient()`

```typescript
function createAuthClient(): IAuthClient
```

**Preconditions:**
- `process.env.AUTH_STRATEGY` is `'session'` or `'token'`

**Postconditions:**
- Returns `SessionAuthClient` when strategy is `'session'`
- Returns `TokenAuthClient` when strategy is `'token'`
- Returned object satisfies `IAuthClient` interface

---

### `TokenAuthClient.login()`

```typescript
async function login(credentials: LoginCredentials): Promise<AuthResult>
```

**Preconditions:**
- `credentials.email` is a valid email string
- `credentials.password` is non-empty

**Postconditions:**
- On success: `AuthStore` contains `user` and `token`; token written to cookie; returns `{ ok: true, user }`
- On failure: `AuthStore` unchanged; returns `{ ok: false, error: string }`
- No partial state mutations on failure

---

### `SessionAuthClient.login()`

```typescript
async function login(credentials: LoginCredentials): Promise<AuthResult>
```

**Preconditions:**
- `credentials.email` and `credentials.password` are non-empty strings
- NextAuth is configured with credentials provider

**Postconditions:**
- On success: NextAuth session cookie is set; returns `{ ok: true, user }`
- On failure: No cookie set; returns `{ ok: false, error: string }`

---

### `middleware()`

```typescript
function middleware(request: NextRequest): NextResponse | Promise<NextResponse>
```

**Preconditions:**
- Request URL is within the `matcher` pattern
- Edge runtime environment

**Postconditions:**
- Returns `NextResponse.next()` for authenticated requests
- Returns `NextResponse.redirect(loginUrl)` for unauthenticated requests
- `loginUrl` includes `callbackUrl` query param set to original pathname

---

## Example Usage

### Bootstrapping the Auth Client (singleton)

```typescript
// lib/auth/client.ts
import { SessionAuthClient } from './session-client'
import { TokenAuthClient } from './token-client'
import type { IAuthClient } from './types'

let _client: IAuthClient | null = null

export function getAuthClient(): IAuthClient {
  if (!_client) {
    _client =
      process.env.AUTH_STRATEGY === 'token'
        ? new TokenAuthClient()
        : new SessionAuthClient()
  }
  return _client
}
```

### Login Form Usage

```typescript
// components/auth/LoginForm.tsx
'use client'

import { getAuthClient } from '@/lib/auth/client'
import { useRouter } from 'next/navigation'

export function LoginForm() {
  const router = useRouter()

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const result = await getAuthClient().login({
      email: form.get('email') as string,
      password: form.get('password') as string,
    })

    if (result.ok) {
      router.push('/dashboard')
    } else {
      // show result.error
    }
  }

  return <form onSubmit={handleSubmit}>{/* fields */}</form>
}
```

### Protected Page (App Router)

```typescript
// app/dashboard/page.tsx
import { redirect } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/next-auth-options'
import { env } from '@/lib/env'

export default async function DashboardPage() {
  if (env.AUTH_STRATEGY === 'session') {
    const session = await getServerSession(authOptions)
    if (!session) redirect('/login')
  }
  // Token strategy: middleware already guards this route
  return <DashboardLayout />
}
```

### Switching Auth Strategy

```bash
# .env.local

# Use NextAuth session-based auth
AUTH_STRATEGY=session
NEXTAUTH_SECRET=your-32-char-secret-here
NEXTAUTH_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=https://api.example.com

# --- OR ---

# Use token-based auth (localStorage + cookie)
AUTH_STRATEGY=token
NEXT_PUBLIC_API_URL=https://api.example.com
```

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Auth Strategy Factory Correctness

*For any* valid `AUTH_STRATEGY` value (`"session"` or `"token"`), the `createAuthClient()` factory SHALL return an instance that satisfies the `IAuthClient` interface and whose concrete type corresponds exactly to the strategy value — `SessionAuthClient` for `"session"` and `TokenAuthClient` for `"token"`.

**Validates: Requirements 1.1, 1.2, 1.5**

---

### Property 2: Auth Factory Singleton Idempotency

*For any* sequence of calls to `getAuthClient()` within the same process, all calls SHALL return the same object reference — the factory never creates more than one instance.

**Validates: Requirement 1.3**

---

### Property 3: Invalid Strategy Rejected at Startup

*For any* string that is not `"session"` or `"token"` (including empty string and absent value), the Zod env schema SHALL throw a validation error when evaluated, preventing the application from starting.

**Validates: Requirement 1.4**

---

### Property 4: Login Failure Never Mutates AuthStore

*For any* auth strategy and any failed login attempt (invalid credentials, network error, or unexpected exception), the `AuthStore` state after the failed call SHALL be identical to the `AuthStore` state before the call — no partial mutations occur.

**Validates: Requirements 2.3, 3.4, 3.6**

---

### Property 5: Successful Login Redirects to callbackUrl or Dashboard

*For any* successful login result and any `callbackUrl` value (including absent), the post-login redirect target SHALL be the `callbackUrl` when present and a valid path, otherwise `/dashboard`.

**Validates: Requirements 2.4, 3.5**

---

### Property 6: Token Login Populates AuthStore Completely

*For any* valid backend response containing `{ accessToken, refreshToken, user }`, calling `TokenAuthClient.login()` SHALL result in the `AuthStore` having `token === accessToken`, `refreshToken === refreshToken`, `user === user`, and `isAuthenticated === true`.

**Validates: Requirement 3.2**

---

### Property 7: Middleware Blocks All Unauthenticated Protected Requests

*For any* request to any path matching `/dashboard/**` or `/api/protected/**` that does not carry a valid credential (valid session token or valid JWT cookie), the Middleware SHALL return a redirect response to `/login` with a `callbackUrl` query parameter equal to the original pathname.

**Validates: Requirements 4.1, 4.2, 4.3, 4.6**

---

### Property 8: Middleware Passes All Authenticated Protected Requests

*For any* request to any path matching `/dashboard/**` or `/api/protected/**` that carries a valid, non-expired credential, the Middleware SHALL return `NextResponse.next()` without modifying the request or response.

**Validates: Requirements 4.1, 4.2, 4.4**

---

### Property 9: Token Refresh Executes At Most Once Per Request

*For any* API request that receives a 401 response, the token refresh flow SHALL execute at most once — a second 401 on the retried request SHALL trigger `AuthStore.reset()` and redirect to `/login` rather than another refresh attempt.

**Validates: Requirements 5.3, 5.5**

---

### Property 10: Successful Token Refresh Retries Original Request with New Token

*For any* original request that receives a 401 and a subsequent successful refresh response, the retried request SHALL include the new `accessToken` in its `Authorization` header, and the `AuthStore` SHALL reflect the new token value.

**Validates: Requirements 5.2**

---

### Property 11: Failed Token Refresh Resets Store

*For any* refresh attempt that fails (refresh endpoint returns 401, network error, or `refreshToken` is null), the `AuthStore` SHALL be reset to its initial state and the user SHALL be redirected to `/login`.

**Validates: Requirements 5.4**

---

### Property 12: NextAuth JWT Callback Refresh Round-Trip

*For any* expired JWT token, the NextAuth JWT callback SHALL attempt a refresh; if the refresh succeeds, the returned token SHALL contain a new `accessToken` and a future `accessTokenExpires`; if the refresh fails, the returned token SHALL contain `error: "RefreshAccessTokenError"` and no other fields shall be mutated.

**Validates: Requirements 6.2, 6.3, 6.4**

---

### Property 13: AuthStore Reset Produces Exact Initial State

*For any* sequence of `AuthStore` mutations (any combination of `setUser`, `setToken`, `setRefreshToken`, `setLoading`), calling `reset()` SHALL produce a state identical to the store's initial state: `{ user: null, token: null, refreshToken: null, isLoading: false, isAuthenticated: false }`.

**Validates: Requirements 7.4, 10.4**

---

### Property 14: AuthStore setUser Maintains isAuthenticated Invariant

*For any* `AuthUser` object passed to `setUser(user)`, the `isAuthenticated` field SHALL be `true` if and only if `user` is non-null after the call.

**Validates: Requirements 7.2, 7.3**

---

### Property 15: UIStore Sidebar Toggle is Self-Inverse

*For any* initial `sidebarOpen` state, calling `toggleSidebar()` twice in succession SHALL return `sidebarOpen` to its original value (round-trip property).

**Validates: Requirement 8.2**

---

### Property 16: UIStore Notification Add/Remove Round-Trip

*For any* notification added via `addNotification(n)`, calling `removeNotification(id)` with the returned `id` SHALL result in a `notifications` array that does not contain that notification and has length equal to the array length before the add.

**Validates: Requirements 8.3, 8.4**

---

### Property 17: Env Schema Rejects Invalid NEXTAUTH_SECRET

*For any* string of length less than 32 characters (or absent value) when `AUTH_STRATEGY=session`, the Zod env schema SHALL throw a validation error.

**Validates: Requirement 9.2**

---

### Property 18: Env Schema Rejects Invalid API URL

*For any* string that is not a valid URL format, the Zod env schema SHALL reject it for `NEXT_PUBLIC_API_URL` with a validation error.

**Validates: Requirement 9.3**

---

### Property 19: AxiosInstance Always Injects Auth Header (Token Strategy)

*For any* outgoing HTTP request made via the AxiosInstance while `AUTH_STRATEGY=token` and a non-null token exists in the `AuthStore`, the request SHALL include an `Authorization: Bearer <token>` header matching the current store token value.

**Validates: Requirement 11.1**

---

### Property 20: LoginForm Rejects All Invalid Email Formats

*For any* string that does not conform to a valid email address format, the LoginForm Zod schema SHALL produce a validation error for the `email` field and prevent form submission.

**Validates: Requirement 14.1**

---

### Property 21: LoginForm Rejects Empty Password

*For any* string that is empty or composed entirely of whitespace, the LoginForm Zod schema SHALL produce a validation error for the `password` field and prevent form submission.

**Validates: Requirement 14.2**

---

### Property 22: API Response Envelope Parsing Round-Trip

*For any* valid `ApiResponse<T>` object, serializing it to JSON and parsing it back through the AxiosInstance response transformer SHALL produce an equivalent object with the same `data`, `message`, `success`, and `pagination` fields.

**Validates: Requirements 15.1, 15.3**

---

### Property 23: API Error Responses Always Produce ApiError Shape

*For any* API response with `success: false`, the AxiosInstance SHALL reject the promise with an `ApiError` object that contains non-empty `message`, `code`, and `statusCode` fields.

**Validates: Requirement 15.2**

---

## Error Handling

### Scenario 1: Invalid Credentials

**Condition**: Backend returns 401 on login attempt
**Response**: `AuthResult { ok: false, error: "Invalid email or password" }` returned to UI; no store mutation
**Recovery**: User corrects credentials and retries

### Scenario 2: Expired Access Token (Token Strategy)

**Condition**: API call returns 401; `_retry` is false
**Response**: Axios interceptor silently refreshes token and retries original request
**Recovery**: Transparent to user; original request completes normally

### Scenario 3: Expired Refresh Token

**Condition**: Refresh endpoint returns 401; or `refreshToken` is null
**Response**: `AuthStore.reset()` called; user redirected to `/login`
**Recovery**: User re-authenticates

### Scenario 4: NextAuth Session Expired (`AUTH_STRATEGY=session`)

**Condition**: JWT callback sets `error: "RefreshAccessTokenError"`
**Response**: Client-side `useSession` hook detects error; triggers `signOut()` and redirect
**Recovery**: User re-authenticates

### Scenario 5: Missing Environment Variables

**Condition**: Zod env validation fails at startup
**Response**: Application throws at module load; Next.js build/start fails with descriptive error
**Recovery**: Developer adds missing env vars

### Scenario 6: Network Error on API Call

**Condition**: Axios request times out or network is unavailable
**Response**: Error propagated to calling component; UI shows error notification via `UIStore`
**Recovery**: User retries; exponential backoff optional

---

## Testing Strategy

### Unit Testing Approach

- Test `SessionAuthClient` and `TokenAuthClient` in isolation with mocked dependencies
- Test `AuthStore` actions and state transitions
- Test `createAuthClient()` factory with both env values
- Test Zod env schema validation with valid and invalid inputs
- Framework: **Jest** + **@testing-library/react**

### Property-Based Testing Approach

**Property Test Library**: `fast-check`

Key properties to test:
- `login()` with any valid credentials always returns `AuthResult` (never throws)
- `middleware()` with any unauthenticated request always redirects (never allows through)
- `AuthStore.reset()` always produces the exact initial state regardless of prior mutations
- Token refresh with any expired token either succeeds or resets store — never leaves partial state

### Integration Testing Approach

- Test full login → dashboard flow with MSW (Mock Service Worker) intercepting API calls
- Test middleware with mock `NextRequest` objects for both strategies
- Test token refresh interceptor end-to-end with simulated 401 → refresh → retry

---

## Performance Considerations

- **Code Splitting**: Each dashboard section is a separate Next.js route segment — lazy loaded automatically
- **Server Components**: Dashboard data-fetching pages use React Server Components to avoid client-side waterfalls
- **Zustand**: Minimal re-renders via selector-based subscriptions (`useAuthStore(s => s.user)`)
- **Tailwind CSS**: PurgeCSS built-in via Tailwind's `content` config — zero unused CSS in production
- **Image Optimisation**: Landing page uses `next/image` with `priority` on above-the-fold assets
- **Font Optimisation**: `next/font` with `display: swap` for zero layout shift

---

## Security Considerations

- **CSRF Protection**: NextAuth handles CSRF tokens automatically for session strategy
- **Token Storage**: Access token stored in Zustand (memory) + synced to `SameSite=Strict` cookie for middleware; NOT in `localStorage` directly to mitigate XSS
- **HttpOnly Cookies**: Refresh token stored in `HttpOnly` cookie set by backend (recommended pattern)
- **Secret Rotation**: `NEXTAUTH_SECRET` rotatable via env without code changes
- **Role-Based Access**: `AuthUser.role` checked in middleware and server components before rendering sensitive data
- **Input Validation**: All form inputs validated client-side (react-hook-form + zod) and server-side
- **Rate Limiting**: Login endpoint should be rate-limited at the infrastructure level (out of scope for boilerplate, documented in README)

---

## Project Structure

```
src/
├── app/
│   ├── (auth)/
│   │   └── login/
│   │       └── page.tsx
│   ├── (marketing)/
│   │   └── page.tsx                  # Landing page
│   ├── dashboard/
│   │   ├── layout.tsx                # Dashboard shell (sidebar + header)
│   │   ├── page.tsx                  # Dashboard home
│   │   ├── profile/
│   │   │   └── page.tsx
│   │   └── settings/
│   │       └── page.tsx
│   ├── api/
│   │   └── auth/
│   │       └── [...nextauth]/
│   │           └── route.ts
│   ├── layout.tsx                    # Root layout (providers)
│   └── globals.css
├── components/
│   ├── auth/
│   │   ├── LoginForm.tsx
│   │   └── AuthGuard.tsx
│   ├── dashboard/
│   │   ├── Sidebar.tsx
│   │   ├── Header.tsx
│   │   ├── StatsCard.tsx
│   │   └── RecentActivity.tsx
│   ├── landing/
│   │   ├── Hero.tsx
│   │   ├── Features.tsx
│   │   ├── Pricing.tsx
│   │   └── Footer.tsx
│   └── ui/                           # Shared primitives (Button, Input, Modal…)
├── lib/
│   ├── auth/
│   │   ├── client.ts                 # Factory: getAuthClient()
│   │   ├── session-client.ts         # SessionAuthClient
│   │   ├── token-client.ts           # TokenAuthClient
│   │   ├── next-auth-options.ts      # NextAuth config
│   │   └── types.ts                  # IAuthClient, AuthUser, etc.
│   ├── api/
│   │   ├── axios.ts                  # Axios instance + interceptors
│   │   └── endpoints.ts              # API endpoint constants
│   ├── stores/
│   │   ├── auth.store.ts             # Zustand auth store
│   │   └── ui.store.ts               # Zustand UI store
│   ├── env.ts                        # Zod-validated env
│   └── utils.ts                      # cn(), formatDate(), etc.
├── hooks/
│   ├── useAuth.ts                    # Unified auth hook (wraps strategy)
│   ├── useCurrentUser.ts
│   └── useSidebar.ts
├── types/
│   ├── next-auth.d.ts
│   └── api.ts
├── middleware.ts                     # Edge route guard
└── config/
    ├── navigation.ts                 # Sidebar nav items
    └── site.ts                       # Site metadata
```

---

## Dependencies

| Package | Purpose |
|---|---|
| `next` (14+) | Framework |
| `react`, `react-dom` | UI runtime |
| `typescript` | Type safety |
| `tailwindcss`, `postcss`, `autoprefixer` | Styling |
| `next-auth` | Session-based auth |
| `zustand` | State management |
| `axios` | HTTP client |
| `zod` | Schema validation (env + forms) |
| `react-hook-form` | Form state management |
| `@hookform/resolvers` | Zod integration for forms |
| `clsx`, `tailwind-merge` | Conditional class utilities |
| `lucide-react` | Icon library |
| `@radix-ui/react-*` | Accessible UI primitives |
| `jest`, `@testing-library/react` | Unit testing |
| `fast-check` | Property-based testing |
| `msw` | API mocking for tests |
