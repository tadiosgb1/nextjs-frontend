# Mock Data System Documentation

## Overview

The Next.js Pro Framework includes a comprehensive mock data system that allows you to develop and test your application without a backend API. This system can be controlled via environment variables and works with both authentication strategies (session-based and token-based).

## Quick Start

### Enable Mock Mode

Set `USE_MOCK_DATA=true` in your `.env.local` file:

```env
USE_MOCK_DATA=true
```

### Test Login Credentials

Use any of these pre-configured mock users:

| Email | Password | Role | Name |
|-------|----------|------|------|
| `admin@example.com` | `admin123` | Admin | Admin User |
| `user@example.com` | `user123` | User | John Doe |
| `moderator@example.com` | `moderator123` | Moderator | Jane Smith |
| `test@test.com` | `test123` | User | Test User |

## Configuration

### Environment Variables

| Variable | Values | Default | Description |
|----------|--------|---------|-------------|
| `USE_MOCK_DATA` | `"true"` \| `"false"` | `"true"` | Enable/disable mock mode |
| `AUTH_STRATEGY` | `"session"` \| `"token"` | `"session"` | Authentication strategy |

### Mock Data Configuration File

Located at `src/lib/mock-data/config.ts`, this file contains:

#### Mock Users Database

```typescript
export const MOCK_USERS = [
  {
    id: '1',
    email: 'admin@example.com',
    password: 'admin123',
    name: 'Admin User',
    role: 'admin',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin',
  },
  // ... more users
]
```

**Customize Users:**
- Add more users to the array
- Change roles: `admin`, `user`, `moderator`
- Update avatars using DiceBear API or custom URLs

#### Mock API Delay

```typescript
export const MOCK_DELAY = 500 // milliseconds
```

Simulates network latency for realistic testing. Set to `0` for instant responses.

#### Token Configuration

```typescript
export const MOCK_TOKEN_CONFIG = {
  expiresIn: 3600,           // 1 hour
  refreshExpiresIn: 604800,  // 7 days
  secret: 'mock-jwt-secret-for-testing-only',
}
```

## How It Works

### Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Authentication Flow                    │
└─────────────────────────────────────────────────────────┘
                          │
                          ▼
              ┌───────────────────────┐
              │  USE_MOCK_DATA=true?  │
              └───────────────────────┘
                    │           │
                   YES          NO
                    │           │
                    ▼           ▼
        ┌──────────────┐  ┌──────────────┐
        │  Mock Auth   │  │  Real API    │
        │  Service     │  │  Backend     │
        └──────────────┘  └──────────────┘
                    │           │
                    └─────┬─────┘
                          ▼
                  ┌──────────────┐
                  │  Auth Result │
                  └──────────────┘
```

### Token-Based Authentication Flow

1. **User submits login form**
   - Email: `user@example.com`
   - Password: `user123`

2. **TokenAuthClient checks `USE_MOCK_DATA`**
   - If `true`: Calls `mockLogin()`
   - If `false`: Calls real API

3. **Mock Service validates credentials**
   - Checks against `MOCK_USERS` array
   - Generates mock tokens
   - Returns user data

4. **Client stores authentication state**
   - Access token in Zustand store
   - Refresh token in Zustand store
   - User data in Zustand store
   - Cookie for middleware

### Session-Based Authentication Flow

1. **User submits login form**
   - Email: `user@example.com`
   - Password: `user123`

2. **NextAuth checks `USE_MOCK_DATA`**
   - If `true`: Calls `mockLogin()`
   - If `false`: Calls real API

3. **Mock Service validates credentials**
   - Checks against `MOCK_USERS` array
   - Generates mock session
   - Returns user data

4. **NextAuth creates session**
   - JWT token in HTTP-only cookie
   - Session data available via `useSession()`

## Mock Services

### Authentication Service

Located at `src/lib/mock-data/auth-service.ts`:

#### `mockLogin(credentials)`

Simulates backend login endpoint.

```typescript
const result = await mockLogin({
  email: 'user@example.com',
  password: 'user123',
})

// Result:
{
  ok: true,
  user: { id: '2', email: 'user@example.com', name: 'John Doe', role: 'user' },
  accessToken: 'mock.eyJzdWIiOiIyIi...',
  refreshToken: 'mock_refresh.eyJzdWIiOiIyIi...',
}
```

#### `mockLogout()`

Simulates backend logout.

```typescript
await mockLogout()
```

#### `mockRefreshToken(refreshToken)`

Simulates token refresh.

```typescript
const tokens = await mockRefreshToken(refreshToken)
// Returns: { accessToken: '...', refreshToken: '...' }
```

#### `mockGetUser(accessToken)`

Simulates fetching current user.

```typescript
const user = await mockGetUser(accessToken)
// Returns: { id: '2', email: 'user@example.com', name: 'John Doe', role: 'user' }
```

## Customizing Mock Data

### Add New User

Edit `src/lib/mock-data/config.ts`:

```typescript
export const MOCK_USERS = [
  // ... existing users
  {
    id: '5',
    email: 'newuser@example.com',
    password: 'password123',
    name: 'New User',
    role: 'user',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=newuser',
  },
]
```

### Change Token Expiration

```typescript
export const MOCK_TOKEN_CONFIG = {
  expiresIn: 7200,           // 2 hours
  refreshExpiresIn: 2592000, // 30 days
  secret: 'your-custom-secret',
}
```

### Adjust Network Delay

```typescript
export const MOCK_DELAY = 1000 // 1 second delay
```

### Add Custom Avatar

```typescript
{
  id: '6',
  email: 'custom@example.com',
  password: 'custom123',
  name: 'Custom User',
  role: 'user',
  avatar: 'https://your-domain.com/avatars/custom-user.jpg',
}
```

## Switching Between Mock and Real Backend

### Development (Mock Mode)

```env
# .env.local
USE_MOCK_DATA=true
AUTH_STRATEGY=session  # or token
```

### Production (Real Backend)

```env
# .env.production
USE_MOCK_DATA=false
AUTH_STRATEGY=session  # or token
NEXT_PUBLIC_API_URL=https://api.yourdomain.com/api
```

### Testing Both Modes

1. **Test with Mock Data:**
   ```bash
   # Set in .env.local
   USE_MOCK_DATA=true
   
   npm run dev
   # Login with: user@example.com / user123
   ```

2. **Test with Real Backend:**
   ```bash
   # Set in .env.local
   USE_MOCK_DATA=false
   NEXT_PUBLIC_API_URL=http://localhost:4000/api
   
   # Start your backend server
   npm run dev
   ```

## Security Considerations

### ⚠️ Important Security Notes

1. **Never use mock mode in production**
   ```env
   # ❌ NEVER in production
   USE_MOCK_DATA=true
   ```

2. **Mock tokens are NOT secure**
   - They are simple base64 encoded strings
   - Anyone can decode them
   - Only for development/testing

3. **Passwords are stored in plain text**
   - In `MOCK_USERS` array
   - Never do this in production
   - Real backend should hash passwords

4. **No real validation**
   - Mock mode bypasses all security checks
   - Only use for development

## Troubleshooting

### Login Fails with Mock Data

**Problem:** Can't login with mock credentials

**Solutions:**
1. Verify `USE_MOCK_DATA=true` in `.env.local`
2. Restart the development server
3. Check email/password spelling
4. Verify user exists in `MOCK_USERS` array

### Session Not Persisting

**Problem:** Session disappears on refresh

**Solutions:**
1. Check `NEXTAUTH_SECRET` is set (≥32 chars)
2. Clear browser cookies and try again
3. Check browser console for errors

### Token Not Working

**Problem:** Token authentication fails

**Solutions:**
1. Check `AUTH_STRATEGY=token` in `.env.local`
2. Verify Zustand store is hydrated
3. Check browser localStorage/cookies

### Mock Mode Not Working

**Problem:** Still calling real API

**Solutions:**
1. Verify `USE_MOCK_DATA=true` in `.env.local`
2. Restart development server
3. Check for typos in env variable name
4. Verify `env.USE_MOCK_DATA` is being read

## Advanced Usage

### Conditional Mock Data

You can conditionally enable mock mode based on environment:

```typescript
// In your code
const shouldUseMock = process.env.NODE_ENV === 'development' || 
                      process.env.USE_MOCK_DATA === 'true'
```

### Custom Mock Endpoints

Extend the mock service for other API endpoints:

```typescript
// src/lib/mock-data/api-service.ts
export async function mockFetchUsers() {
  await mockDelay()
  return MOCK_USERS.map(({ password, ...user }) => user)
}

export async function mockUpdateUser(id: string, data: Partial<AuthUser>) {
  await mockDelay()
  const user = MOCK_USERS.find(u => u.id === id)
  if (!user) throw new Error('User not found')
  return { ...user, ...data }
}
```

### Mock Data Persistence

For testing, you might want to persist mock data changes:

```typescript
// Using localStorage
const mockDatabase = JSON.parse(localStorage.getItem('mockDb') || '{}')

export function updateMockUser(id: string, data: Partial<AuthUser>) {
  mockDatabase.users = mockDatabase.users || {}
  mockDatabase.users[id] = { ...mockDatabase.users[id], ...data }
  localStorage.setItem('mockDb', JSON.stringify(mockDatabase))
}
```

## Best Practices

1. **Use mock mode for:**
   - Local development without backend
   - UI/UX testing
   - Demo presentations
   - Prototyping

2. **Use real backend for:**
   - Integration testing
   - Performance testing
   - Security testing
   - Production deployment

3. **Keep mock data realistic:**
   - Use realistic email formats
   - Include various user roles
   - Test edge cases (long names, special characters)

4. **Document custom mock data:**
   - Add comments for custom users
   - Document any special test cases
   - Keep mock data in sync with real data structure

## Summary

The mock data system provides:
- ✅ Zero-backend development
- ✅ Instant testing with pre-configured users
- ✅ Easy switching between mock and real API
- ✅ Customizable users and configuration
- ✅ Works with both auth strategies
- ✅ Simulates real API behavior with delays

**Key Files:**
- `src/lib/mock-data/config.ts` - Mock data configuration
- `src/lib/mock-data/auth-service.ts` - Mock auth services
- `src/lib/auth/token-client.ts` - Token auth with mock support
- `src/lib/auth/next-auth-options.ts` - Session auth with mock support

**Environment Variables:**
- `USE_MOCK_DATA` - Enable/disable mock mode
- `AUTH_STRATEGY` - Choose authentication strategy
