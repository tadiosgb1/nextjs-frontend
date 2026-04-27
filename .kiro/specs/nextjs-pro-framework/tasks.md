# Implementation Plan: Next.js Pro Framework

## Overview

Build the full Next.js Pro Framework boilerplate incrementally: project scaffolding and types first, then the core auth layer (env, stores, clients, middleware), then the HTTP client, then UI pages and components, and finally wiring everything together. Each step produces runnable, tested code before the next begins.

## Tasks

- [x] 1. Scaffold project structure and install dependencies
  - Initialise a Next.js 14+ project with `--typescript --tailwind --app --src-dir --import-alias "@/*"`
  - Create all empty directories from the design's project structure (`src/app`, `src/components`, `src/lib`, `src/hooks`, `src/types`, `src/config`)
  - Add all packages from the design's dependency table to `package.json` and install them: `next-auth`, `zustand`, `axios`, `zod`, `react-hook-form`, `@hookform/resolvers`, `clsx`, `tailwind-merge`, `lucide-react`, `@radix-ui/react-*`, `jest`, `@testing-library/react`, `fast-check`, `msw`
  - Configure `tsconfig.json` with strict mode and the `@/*` path alias pointing to `src/`
  - Configure `tailwind.config.ts` with the `src/` content glob
  - Create `.env.local.example` documenting all env vars from the design
  - _Requirements: 9.1, 9.4_

- [ ] 2. Implement environment validation
  - [x] 2.1 Create `src/lib/env.ts` with the Zod schema from the design
    - Define `envSchema` with `AUTH_STRATEGY`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL`, `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_APP_NAME`, `NEXT_PUBLIC_APP_URL`
    - Add cross-field refinement: require `NEXTAUTH_SECRET` (≥ 32 chars) when `AUTH_STRATEGY=session`
    - Export validated `env` object and `Env` type
    - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5_

  - [ ]* 2.2 Write property test for env schema validation
    - **Property 3: Invalid Strategy Rejected at Startup** — any non-`"session"`/`"token"` string throws
    - **Property 17: Env Schema Rejects Invalid NEXTAUTH_SECRET** — secret < 32 chars throws when strategy=session
    - **Property 18: Env Schema Rejects Invalid API URL** — non-URL string rejected for `NEXT_PUBLIC_API_URL`
    - **Validates: Requirements 9.1, 9.2, 9.3**

- [ ] 3. Implement core auth types and stores
  - [x] 3.1 Create `src/types/api.ts` with shared API types
    - Define `ApiResponse<T>`, `Pagination`, and `ApiError` types from the design
    - _Requirements: 15.1, 15.2, 15.3_

  - [x] 3.2 Create `src/types/next-auth.d.ts` with NextAuth module augmentation
    - Extend `Session` with `user: AuthUser`, `accessToken`, and optional `error`
    - Extend `JWT` with `accessToken`, `refreshToken`, `accessTokenExpires`, `user`, and optional `error`
    - _Requirements: 6.1, 6.2, 6.3, 6.4_

  - [x] 3.3 Create `src/lib/auth/types.ts` with all auth domain types
    - Define `IAuthClient` interface, `LoginCredentials`, `AuthUser`, `AuthResult`, `UserRole`
    - _Requirements: 1.5, 2.1, 3.1_

  - [x] 3.4 Create `src/lib/stores/auth.store.ts` with Zustand AuthStore
    - Implement `AuthState` and `AuthActions` interfaces from the design
    - Implement `setUser` (sets `isAuthenticated` based on nullability), `setToken`, `setRefreshToken`, `setLoading`, `reset`
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5_

  - [ ]* 3.5 Write property tests for AuthStore
    - **Property 13: AuthStore Reset Produces Exact Initial State** — any mutation sequence followed by `reset()` equals initial state
    - **Property 14: AuthStore setUser Maintains isAuthenticated Invariant** — `isAuthenticated` is true iff user is non-null
    - **Validates: Requirements 7.2, 7.3, 7.4**

  - [x] 3.6 Create `src/lib/stores/ui.store.ts` with Zustand UIStore
    - Implement `UIState` and `UIActions` interfaces from the design
    - Implement `toggleSidebar`, `setSidebarOpen`, `setTheme`, `addNotification` (generates unique id), `removeNotification`
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5_

  - [ ]* 3.7 Write property tests for UIStore
    - **Property 15: UIStore Sidebar Toggle is Self-Inverse** — `toggleSidebar()` twice returns to original state
    - **Property 16: UIStore Notification Add/Remove Round-Trip** — add then remove by id leaves array at original length
    - **Validates: Requirements 8.2, 8.3, 8.4**

- [ ] 4. Checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 5. Implement the Axios HTTP client
  - [x] 5.1 Create `src/lib/api/endpoints.ts` with API endpoint constants
    - Export constants for `/auth/login`, `/auth/logout`, `/auth/refresh`, and a placeholder for protected endpoints
    - _Requirements: 11.4_

  - [x] 5.2 Create `src/lib/api/axios.ts` with the pre-configured AxiosInstance
    - Set `baseURL` from `env.NEXT_PUBLIC_API_URL`
    - Add request interceptor: inject `Authorization: Bearer <token>` from AuthStore when `AUTH_STRATEGY=token` and token is non-null
    - Add response interceptor: unwrap `ApiResponse<T>` envelope; on `success: false` reject with `ApiError`
    - Implement token refresh interceptor algorithm from the design (401 → refresh → retry, `_retry` flag, reset + redirect on failure)
    - Export typed `apiClient` with `get`, `post`, `put`, `patch`, `delete` methods
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 11.1, 11.2, 11.3, 11.4, 15.1, 15.2, 15.3_

  - [ ]* 5.3 Write property tests for AxiosInstance
    - **Property 9: Token Refresh Executes At Most Once Per Request** — second 401 triggers reset, not another refresh
    - **Property 10: Successful Token Refresh Retries Original Request with New Token** — retried request has new Bearer token
    - **Property 11: Failed Token Refresh Resets Store** — null refreshToken or 401 on refresh → store reset
    - **Property 19: AxiosInstance Always Injects Auth Header (Token Strategy)** — every request has correct Bearer header when token is set
    - **Property 22: API Response Envelope Parsing Round-Trip** — valid `ApiResponse<T>` serialise/parse produces equivalent object
    - **Property 23: API Error Responses Always Produce ApiError Shape** — `success: false` rejects with non-empty `message`, `code`, `statusCode`
    - **Validates: Requirements 5.3, 5.4, 5.5, 11.1, 15.1, 15.2**

- [ ] 6. Implement the auth client layer
  - [x] 6.1 Create `src/lib/auth/next-auth-options.ts` with NextAuth configuration
    - Configure `CredentialsProvider` that POSTs to backend `/auth/login`
    - Implement `jwt` callback using the `jwtCallback` algorithm from the design (first sign-in population, expiry check, refresh)
    - Implement `session` callback to expose `accessToken` and `user` on the client session
    - _Requirements: 2.1, 2.2, 6.1, 6.2, 6.3, 6.4_

  - [x] 6.2 Create `src/app/api/auth/[...nextauth]/route.ts`
    - Export `GET` and `POST` handlers using `NextAuth(authOptions)`
    - _Requirements: 2.1, 2.2_

  - [x] 6.3 Create `src/lib/auth/session-client.ts` implementing `SessionAuthClient`
    - Implement `login`: call `signIn("credentials", ...)`, map result to `AuthResult`
    - Implement `logout`: call `signOut()`
    - Implement `getUser`: call `getSession()` and map to `AuthUser | null`
    - Implement `getToken`: return `null` (session strategy; token lives in cookie)
    - Implement `isAuthenticated`: check session existence
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 10.1_

  - [ ]* 6.4 Write unit tests for SessionAuthClient
    - Test successful login returns `{ ok: true, user }`
    - Test failed login returns `{ ok: false, error }` without store mutation
    - Test logout calls `signOut`
    - _Requirements: 2.1, 2.2, 2.3_

  - [x] 6.5 Create `src/lib/auth/token-client.ts` implementing `TokenAuthClient`
    - Implement `login`: POST via AxiosInstance, call `AuthStore.setToken/setRefreshToken/setUser`, write `auth-token` cookie (`SameSite=Strict`), return `AuthResult`
    - Implement `logout`: call `AuthStore.reset()`, clear `auth-token` cookie
    - Implement `getUser`: return `AuthStore.getState().user`
    - Implement `getToken`: return `AuthStore.getState().token`
    - Implement `isAuthenticated`: return `AuthStore.getState().isAuthenticated`
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 10.2, 10.4_

  - [ ]* 6.6 Write property tests for TokenAuthClient
    - **Property 4: Login Failure Never Mutates AuthStore** — any failed login leaves store identical to pre-call state
    - **Property 6: Token Login Populates AuthStore Completely** — valid backend response sets token, refreshToken, user, isAuthenticated=true
    - **Validates: Requirements 3.2, 3.4, 3.6**

  - [x] 6.7 Create `src/lib/auth/client.ts` with the `getAuthClient()` singleton factory
    - Implement the singleton pattern from the design's example usage
    - Return `TokenAuthClient` when `AUTH_STRATEGY=token`, else `SessionAuthClient`
    - _Requirements: 1.1, 1.2, 1.3, 1.5_

  - [ ]* 6.8 Write property tests for auth factory
    - **Property 1: Auth Strategy Factory Correctness** — `"session"` → `SessionAuthClient`, `"token"` → `TokenAuthClient`
    - **Property 2: Auth Factory Singleton Idempotency** — repeated calls return same object reference
    - **Validates: Requirements 1.1, 1.2, 1.3**

- [ ] 7. Implement middleware route guard
  - [x] 7.1 Create `src/middleware.ts` with the Edge Runtime route guard
    - Implement the `middlewareGuard` algorithm from the design
    - Session strategy: use `getToken()` from `next-auth/jwt` with `NEXTAUTH_SECRET`
    - Token strategy: read `auth-token` cookie and verify JWT
    - Redirect unauthenticated requests to `/login?callbackUrl=<pathname>`
    - Export `config` with matcher `['/dashboard/:path*', '/api/protected/:path*']`
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6_

  - [ ]* 7.2 Write property tests for middleware
    - **Property 7: Middleware Blocks All Unauthenticated Protected Requests** — any request without valid credential to `/dashboard/**` redirects to `/login?callbackUrl=...`
    - **Property 8: Middleware Passes All Authenticated Protected Requests** — valid credential → `NextResponse.next()`
    - **Validates: Requirements 4.1, 4.2, 4.3, 4.4, 4.6**

- [ ] 8. Checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 9. Implement custom hooks
  - [x] 9.1 Create `src/hooks/useAuth.ts`
    - Wrap `getAuthClient()` and expose `login`, `logout`, `user`, `isAuthenticated`, `isLoading`
    - For session strategy, sync from `useSession()`; for token strategy, sync from `useAuthStore`
    - _Requirements: 1.5, 7.1_

  - [x] 9.2 Create `src/hooks/useCurrentUser.ts`
    - Return the current `AuthUser | null` from the active strategy
    - _Requirements: 7.1, 7.2_

  - [x] 9.3 Create `src/hooks/useSidebar.ts`
    - Expose `sidebarOpen` and `toggleSidebar` from UIStore
    - _Requirements: 8.1, 8.2_

- [ ] 10. Implement shared UI primitives
  - [x] 10.1 Create `src/lib/utils.ts`
    - Implement `cn()` using `clsx` + `tailwind-merge`
    - Implement `formatDate()` utility
    - _Requirements: 13.1_

  - [x] 10.2 Create `src/config/site.ts` and `src/config/navigation.ts`
    - Export site metadata (`name`, `description`, `url`) from `env`
    - Export sidebar navigation items array (label, href, icon)
    - _Requirements: 12.3, 13.2_

  - [x] 10.3 Create shared UI primitives in `src/components/ui/`
    - Implement `Button`, `Input`, `Modal`, `Badge`, `Card` components using Tailwind + Radix UI primitives
    - Each component accepts standard HTML props plus variant/size props
    - _Requirements: 12.2, 13.1, 14.3_

- [ ] 11. Implement auth components and login page
  - [x] 11.1 Create `src/components/auth/LoginForm.tsx`
    - Use `react-hook-form` with Zod resolver (email format + non-empty password)
    - Call `useAuth().login()` on submit; display field-level errors on validation failure
    - On success redirect to `callbackUrl` (from `useSearchParams`) or `/dashboard`
    - For session strategy: detect `error: "RefreshAccessTokenError"` in session and call `signOut()`
    - _Requirements: 2.4, 3.5, 5.5, 6.5, 14.1, 14.2, 14.3, 14.4_

  - [ ]* 11.2 Write property tests for LoginForm validation
    - **Property 20: LoginForm Rejects All Invalid Email Formats** — any non-email string produces validation error
    - **Property 21: LoginForm Rejects Empty Password** — empty/whitespace-only string produces validation error
    - **Validates: Requirements 14.1, 14.2**

  - [x] 11.3 Create `src/components/auth/AuthGuard.tsx`
    - Client component that checks `isAuthenticated`; redirects to `/login` if false
    - _Requirements: 4.3_

  - [x] 11.4 Create `src/app/(auth)/login/page.tsx`
    - Render `LoginForm` inside a centred card layout
    - _Requirements: 2.1, 3.1, 14.1_

  - [ ]* 11.5 Write property test for login redirect
    - **Property 5: Successful Login Redirects to callbackUrl or Dashboard** — any valid callbackUrl redirects there; absent callbackUrl redirects to `/dashboard`
    - **Validates: Requirements 2.4, 3.5**

- [ ] 12. Implement landing page
  - [x] 12.1 Create `src/components/landing/Hero.tsx`
    - Render headline, sub-headline, CTA button linking to `/login`
    - Use `next/image` with `priority` for hero image
    - _Requirements: 12.1, 12.3, 12.4_

  - [x] 12.2 Create `src/components/landing/Features.tsx`
    - Render a grid of feature cards (icon, title, description)
    - _Requirements: 12.2_

  - [x] 12.3 Create `src/components/landing/Pricing.tsx`
    - Render pricing tiers with feature lists and CTA buttons
    - _Requirements: 12.2_

  - [x] 12.4 Create `src/components/landing/Footer.tsx`
    - Render site links, copyright, and social icons using `lucide-react`
    - _Requirements: 12.2_

  - [x] 12.5 Create `src/app/(marketing)/page.tsx`
    - Compose `Hero`, `Features`, `Pricing`, `Footer` as a React Server Component
    - _Requirements: 12.1, 12.2, 12.3_

- [ ] 13. Implement dashboard shell and pages
  - [x] 13.1 Create `src/components/dashboard/Sidebar.tsx`
    - Render navigation items from `config/navigation.ts`
    - Subscribe to `useSidebar()` for open/closed state; animate with Tailwind transitions
    - _Requirements: 13.1, 13.3_

  - [x] 13.2 Create `src/components/dashboard/Header.tsx`
    - Render page title, sidebar toggle button (dispatches `toggleSidebar`), and user avatar/logout button
    - Call `useAuth().logout()` on logout click
    - _Requirements: 10.1, 10.2, 10.3, 13.1_

  - [x] 13.3 Create `src/components/dashboard/StatsCard.tsx` and `RecentActivity.tsx`
    - `StatsCard`: display a metric label, value, and trend indicator
    - `RecentActivity`: display a list of recent activity items
    - _Requirements: 13.1_

  - [x] 13.4 Create `src/app/dashboard/layout.tsx`
    - Server component layout wrapping all `/dashboard/**` routes with `Sidebar` and `Header`
    - _Requirements: 13.1, 13.4_

  - [x] 13.5 Create `src/app/dashboard/page.tsx`
    - React Server Component; render `StatsCard` grid and `RecentActivity`
    - _Requirements: 13.2, 13.4_

  - [x] 13.6 Create `src/app/dashboard/profile/page.tsx` and `src/app/dashboard/settings/page.tsx`
    - Profile page: display current user info from `AuthStore`/session
    - Settings page: render theme selector wired to `UIStore.setTheme`
    - _Requirements: 13.2_

- [ ] 14. Implement root layout and providers
  - [x] 14.1 Create `src/app/globals.css`
    - Import Tailwind base, components, utilities
    - Define CSS custom properties for theme colours
    - _Requirements: 12.1, 13.1_

  - [x] 14.2 Create `src/app/layout.tsx` as the root layout
    - Wrap the app with `SessionProvider` (NextAuth) and Zustand store hydration
    - Use `next/font` for zero-layout-shift font loading
    - _Requirements: 2.1, 3.1, 13.1_

- [ ] 15. Checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 16. Wire everything together and validate end-to-end
  - [x] 16.1 Verify auth strategy switching works end-to-end
    - Confirm that changing `AUTH_STRATEGY` in `.env.local` switches the client, middleware, and store behaviour without any other code changes
    - Write an integration test using MSW that simulates the full login → dashboard flow for both strategies
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5_

  - [ ]* 16.2 Write integration tests for token refresh flow
    - Use MSW to simulate 401 → refresh → retry sequence
    - Verify `_retry` flag prevents infinite loops
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5_

  - [ ]* 16.3 Write integration tests for NextAuth session refresh
    - Mock JWT callback with expired token; verify `RefreshAccessTokenError` propagation
    - _Requirements: 6.2, 6.3, 6.4, 6.5_

  - [ ] 16.4 Verify middleware matcher covers all protected routes
    - Confirm `/dashboard`, `/dashboard/profile`, `/dashboard/settings`, and `/api/protected/**` are all guarded
    - _Requirements: 4.5_

- [ ] 17. Final checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP
- Each task references specific requirements for traceability
- Checkpoints at tasks 4, 8, 15, and 17 ensure incremental validation
- Property tests use `fast-check` and validate universal correctness properties from the design document
- Unit tests use `jest` + `@testing-library/react` and validate specific examples and edge cases
- MSW is used for API mocking in integration tests
