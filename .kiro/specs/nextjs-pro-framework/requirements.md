# Requirements Document

## Introduction

The Next.js Pro Framework is a professional, company-grade Next.js boilerplate built with TypeScript, Tailwind CSS, and a pluggable dual-authentication strategy. It supports session-based authentication via NextAuth.js or token-based authentication via localStorage/cookies, switchable through a single environment variable (`AUTH_STRATEGY`). The framework ships with a public landing page, a protected dashboard, global state management via Zustand, and a folder structure designed to scale from startup to enterprise.

## Glossary

- **AuthClient**: The strategy adapter (`IAuthClient`) that provides a unified interface for all authentication operations, with the concrete implementation determined at runtime by `AUTH_STRATEGY`.
- **SessionAuthClient**: The `IAuthClient` implementation that delegates to NextAuth.js for session-based authentication.
- **TokenAuthClient**: The `IAuthClient` implementation that delegates to the Axios instance and Zustand store for token-based authentication.
- **AuthStore**: The Zustand store that holds client-side authentication state (user, token, refreshToken, loading state).
- **UIStore**: The Zustand store that holds global UI state (sidebar, theme, notifications).
- **Middleware**: The Next.js Edge Runtime route guard (`middleware.ts`) that protects routes by validating credentials before allowing access.
- **AxiosInstance**: The pre-configured HTTP client with auth header injection and 401 refresh interceptor.
- **LoginPage**: The `/login` page that renders the login form and delegates to the AuthClient.
- **Dashboard**: The protected area of the application under `/dashboard/**`.
- **LandingPage**: The public marketing page at `/`.
- **Env**: The Zod-validated environment configuration object.
- **AuthResult**: The discriminated union `{ ok: true; user: AuthUser } | { ok: false; error: string }` returned by login operations.
- **AuthUser**: The user object with fields `id`, `name`, `email`, `role`, and optional `avatar`.
- **UserRole**: The enum `'admin' | 'user' | 'viewer'` representing a user's access level.
- **callbackUrl**: The original URL a user attempted to access before being redirected to login.

---

## Requirements

### Requirement 1: Auth Strategy Selection

**User Story:** As a developer, I want to switch authentication strategies with a single environment variable, so that I can adapt the boilerplate to any backend without changing application code.

#### Acceptance Criteria

1. WHEN `AUTH_STRATEGY` is set to `"session"`, THE AuthClient factory SHALL return a `SessionAuthClient` instance.
2. WHEN `AUTH_STRATEGY` is set to `"token"`, THE AuthClient factory SHALL return a `TokenAuthClient` instance.
3. THE AuthClient factory SHALL return the same singleton instance on repeated calls within the same process.
4. IF `AUTH_STRATEGY` is absent or set to an invalid value, THEN THE Env SHALL throw a validation error at module load time, preventing application startup.
5. THE AuthClient SHALL expose the `IAuthClient` interface regardless of which strategy is active.

---

### Requirement 2: Session-Based Login (`AUTH_STRATEGY=session`)

**User Story:** As a user, I want to log in with my email and password using NextAuth.js, so that my session is managed securely via server-side cookies.

#### Acceptance Criteria

1. WHEN a user submits valid credentials on the LoginPage, THE SessionAuthClient SHALL call `signIn("credentials", { email, password })` and return `AuthResult { ok: true, user }`.
2. WHEN NextAuth.js successfully authenticates the user, THE SessionAuthClient SHALL set a session cookie and return the authenticated `AuthUser`.
3. WHEN a user submits invalid credentials, THE SessionAuthClient SHALL return `AuthResult { ok: false, error: "Invalid email or password" }` without mutating the AuthStore.
4. WHEN a session-based login succeeds, THE LoginPage SHALL redirect the user to the `callbackUrl` if present, otherwise to `/dashboard`.
5. IF the NextAuth.js `signIn` call throws an unexpected error, THEN THE SessionAuthClient SHALL return `AuthResult { ok: false, error: string }` with a descriptive message.

---

### Requirement 3: Token-Based Login (`AUTH_STRATEGY=token`)

**User Story:** As a user, I want to log in with my email and password using a token-based flow, so that my access token is managed in memory and my session persists via a cookie.

#### Acceptance Criteria

1. WHEN a user submits valid credentials on the LoginPage, THE TokenAuthClient SHALL POST to `/auth/login` via the AxiosInstance and return `AuthResult { ok: true, user }`.
2. WHEN the backend returns `{ accessToken, refreshToken, user }`, THE TokenAuthClient SHALL call `AuthStore.setToken(accessToken)`, `AuthStore.setRefreshToken(refreshToken)`, and `AuthStore.setUser(user)`.
3. WHEN a token-based login succeeds, THE TokenAuthClient SHALL write the access token to a `SameSite=Strict` cookie for Middleware reads.
4. WHEN the backend returns an error response, THE TokenAuthClient SHALL return `AuthResult { ok: false, error: string }` without mutating the AuthStore.
5. WHEN a token-based login succeeds, THE LoginPage SHALL redirect the user to the `callbackUrl` if present, otherwise to `/dashboard`.
6. IF the network request fails, THEN THE TokenAuthClient SHALL return `AuthResult { ok: false, error: string }` without mutating the AuthStore.

---

### Requirement 4: Route Protection (Middleware)

**User Story:** As a system operator, I want all dashboard routes to be protected by server-side middleware, so that unauthenticated users cannot access protected content.

#### Acceptance Criteria

1. WHILE `AUTH_STRATEGY=session`, THE Middleware SHALL validate the request by calling `getToken()` with the NextAuth secret and checking the token expiry.
2. WHILE `AUTH_STRATEGY=token`, THE Middleware SHALL validate the request by reading the `auth-token` cookie and verifying the JWT signature.
3. WHEN an unauthenticated request targets a route matching `/dashboard/**`, THE Middleware SHALL redirect to `/login?callbackUrl=<originalPathname>`.
4. WHEN an authenticated request targets a route matching `/dashboard/**`, THE Middleware SHALL call `NextResponse.next()` without modifying the request.
5. THE Middleware SHALL apply its matcher to `/dashboard/:path*` and `/api/protected/:path*`.
6. IF the `auth-token` cookie is present but contains an invalid JWT, THEN THE Middleware SHALL redirect to `/login?callbackUrl=<originalPathname>`.

---

### Requirement 5: Token Refresh (Token Strategy)

**User Story:** As a user, I want my expired access token to be refreshed transparently, so that I am not interrupted while using the application.

#### Acceptance Criteria

1. WHEN the AxiosInstance receives a 401 response and `_retry` is false, THE AxiosInstance SHALL POST to `/auth/refresh` with the current `refreshToken` from the AuthStore.
2. WHEN the refresh request succeeds, THE AxiosInstance SHALL call `AuthStore.setToken(newAccessToken)` and retry the original request with the new token.
3. WHEN the refresh request succeeds, THE AxiosInstance SHALL set `_retry = true` on the original request config before retrying.
4. IF the refresh request returns a 401 or the `refreshToken` is null, THEN THE AxiosInstance SHALL call `AuthStore.reset()` and redirect the user to `/login`.
5. IF `_retry` is already true on a 401 response, THEN THE AxiosInstance SHALL call `AuthStore.reset()` and redirect the user to `/login` without attempting another refresh.

---

### Requirement 6: Session Token Refresh (Session Strategy)

**User Story:** As a user, I want my NextAuth.js session token to be refreshed transparently, so that my session remains valid without requiring re-authentication.

#### Acceptance Criteria

1. WHEN the NextAuth JWT callback is invoked and the access token has not expired, THE NextAuth JWT callback SHALL return the existing token unchanged.
2. WHEN the NextAuth JWT callback is invoked and the access token has expired, THE NextAuth JWT callback SHALL attempt to refresh the token by calling the backend refresh endpoint.
3. WHEN the refresh succeeds, THE NextAuth JWT callback SHALL return a new token with the updated `accessToken` and reset `accessTokenExpires`.
4. IF the refresh fails, THEN THE NextAuth JWT callback SHALL return the token with `error: "RefreshAccessTokenError"`.
5. WHEN the client-side session contains `error: "RefreshAccessTokenError"`, THE LoginPage SHALL call `signOut()` and redirect the user to `/login`.

---

### Requirement 7: AuthStore State Management

**User Story:** As a developer, I want a Zustand store to manage authentication state, so that all components have a consistent, reactive source of truth for the current user and token.

#### Acceptance Criteria

1. THE AuthStore SHALL expose `user`, `token`, `refreshToken`, `isLoading`, and `isAuthenticated` as readable state fields.
2. WHEN `AuthStore.setUser(user)` is called with a non-null `AuthUser`, THE AuthStore SHALL update `user` and set `isAuthenticated` to `true`.
3. WHEN `AuthStore.setUser(null)` is called, THE AuthStore SHALL set `user` to `null` and `isAuthenticated` to `false`.
4. WHEN `AuthStore.reset()` is called, THE AuthStore SHALL set all state fields to their initial values: `user: null`, `token: null`, `refreshToken: null`, `isLoading: false`, `isAuthenticated: false`.
5. WHEN `AuthStore.setToken(token)` is called, THE AuthStore SHALL update the `token` field.

---

### Requirement 8: UIStore State Management

**User Story:** As a developer, I want a Zustand store to manage global UI state, so that sidebar, theme, and notification state is shared across all components.

#### Acceptance Criteria

1. THE UIStore SHALL expose `sidebarOpen`, `theme`, and `notifications` as readable state fields.
2. WHEN `UIStore.toggleSidebar()` is called, THE UIStore SHALL set `sidebarOpen` to the boolean negation of its current value.
3. WHEN `UIStore.addNotification(n)` is called, THE UIStore SHALL append a new `Notification` object with a unique `id` to the `notifications` array.
4. WHEN `UIStore.removeNotification(id)` is called, THE UIStore SHALL remove the notification with the matching `id` from the `notifications` array.
5. WHEN `UIStore.setTheme(theme)` is called, THE UIStore SHALL update the `theme` field to the provided value.

---

### Requirement 9: Environment Validation

**User Story:** As a developer, I want the application to validate all required environment variables at startup, so that misconfiguration is caught immediately with a clear error message.

#### Acceptance Criteria

1. THE Env SHALL validate the environment using a Zod schema at module load time before any other module consumes environment variables.
2. IF `AUTH_STRATEGY=session` and `NEXTAUTH_SECRET` is absent or shorter than 32 characters, THEN THE Env SHALL throw a Zod validation error.
3. IF `NEXT_PUBLIC_API_URL` is absent or not a valid URL, THEN THE Env SHALL throw a Zod validation error.
4. WHEN all required environment variables are present and valid, THE Env SHALL export a typed `Env` object with all validated values.
5. IF `AUTH_STRATEGY` is not provided, THEN THE Env SHALL default to `"session"`.

---

### Requirement 10: Logout

**User Story:** As a user, I want to log out of the application, so that my session or token is invalidated and I am returned to the login page.

#### Acceptance Criteria

1. WHEN `AuthClient.logout()` is called with `AUTH_STRATEGY=session`, THE SessionAuthClient SHALL call `signOut()` and clear the NextAuth session cookie.
2. WHEN `AuthClient.logout()` is called with `AUTH_STRATEGY=token`, THE TokenAuthClient SHALL call `AuthStore.reset()` and clear the `auth-token` cookie.
3. WHEN logout completes, THE LoginPage SHALL be displayed to the user.
4. WHEN `AuthStore.reset()` is called during logout, THE AuthStore SHALL contain no residual `user`, `token`, or `refreshToken` data.

---

### Requirement 11: AxiosInstance HTTP Client

**User Story:** As a developer, I want a pre-configured Axios instance that automatically injects auth headers, so that all API calls are authenticated without manual token management.

#### Acceptance Criteria

1. WHILE `AUTH_STRATEGY=token`, THE AxiosInstance SHALL inject an `Authorization: Bearer <token>` header on every outgoing request using the current token from the AuthStore.
2. THE AxiosInstance SHALL expose typed `get`, `post`, `put`, `patch`, and `delete` methods that return the unwrapped response data.
3. WHEN a network error occurs, THE AxiosInstance SHALL propagate the error to the calling component.
4. THE AxiosInstance SHALL use `NEXT_PUBLIC_API_URL` as its base URL.

---

### Requirement 12: Landing Page

**User Story:** As a visitor, I want to see a polished public landing page, so that I can learn about the product and navigate to the login page.

#### Acceptance Criteria

1. THE LandingPage SHALL be publicly accessible at `/` without authentication.
2. THE LandingPage SHALL render a `Hero` section, a `Features` section, a `Pricing` section, and a `Footer` component.
3. THE LandingPage SHALL include a navigation link to `/login`.
4. THE LandingPage SHALL use `next/image` with `priority` for above-the-fold images.

---

### Requirement 13: Dashboard Shell

**User Story:** As an authenticated user, I want a consistent dashboard layout with a sidebar and header, so that I can navigate between dashboard sections efficiently.

#### Acceptance Criteria

1. THE Dashboard SHALL render a `Sidebar` component and a `Header` component as part of the shared layout for all `/dashboard/**` routes.
2. THE Dashboard SHALL include routes for `/dashboard` (home), `/dashboard/profile`, and `/dashboard/settings`.
3. WHEN the `UIStore.toggleSidebar()` action is dispatched, THE Sidebar SHALL update its open/closed state reactively.
4. THE Dashboard SHALL use React Server Components for data-fetching pages to avoid client-side waterfalls.

---

### Requirement 14: Form Validation

**User Story:** As a user, I want login form inputs to be validated before submission, so that I receive immediate feedback on invalid input.

#### Acceptance Criteria

1. THE LoginForm SHALL validate `email` as a valid email address format before submission.
2. THE LoginForm SHALL validate `password` as a non-empty string before submission.
3. WHEN validation fails, THE LoginForm SHALL display a descriptive error message adjacent to the invalid field without submitting the form.
4. THE LoginForm SHALL use `react-hook-form` with a Zod resolver for client-side validation.

---

### Requirement 15: API Response Handling

**User Story:** As a developer, I want all API responses to follow a consistent envelope format, so that error handling and pagination are predictable across the application.

#### Acceptance Criteria

1. THE AxiosInstance SHALL expect API responses to conform to the `ApiResponse<T>` envelope with `data`, `message`, `success`, and optional `pagination` fields.
2. WHEN an API response contains `success: false`, THE AxiosInstance SHALL reject the promise with an `ApiError` object containing `message`, `code`, `statusCode`, and optional `details`.
3. WHEN an API response contains pagination metadata, THE AxiosInstance SHALL make the `Pagination` object available to the calling component.
