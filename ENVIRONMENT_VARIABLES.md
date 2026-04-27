# Environment Variables Documentation

This document provides detailed information about all environment variables used in the Next.js Pro Framework.

## Environment Files

| File | Purpose | Committed to Git |
|------|---------|------------------|
| `.env.local.example` | Template for local development | ✅ Yes |
| `.env.local` | Local development environment variables | ❌ No |
| `.env.production.example` | Template for production | ✅ Yes |
| `.env.production` | Production environment variables | ❌ No |

## Environment Variables

### AUTH_STRATEGY

**Description**: Controls which authentication implementation is used.

**Accepted Values**: 
- `"session"` - Use NextAuth.js with server-side session cookies
- `"token"` - Use JWT tokens stored in memory (Zustand) + secure cookies

**Default**: `"session"`

**Required**: No (has default)

**Example**:
```env
AUTH_STRATEGY=session
```

**When to use each strategy**:

| Strategy | Use Case |
|----------|----------|
| `session` | Traditional server-side sessions, OAuth providers (Google, GitHub), server-rendered pages |
| `token` | Stateless API backends, mobile + web apps sharing backend, microservices architecture |

---

### NEXTAUTH_SECRET

**Description**: A random string used to sign JWT tokens for NextAuth.js.

**Required**: ✅ Yes (when `AUTH_STRATEGY=session`)

**Minimum Length**: 32 characters

**Generate with**:
```bash
openssl rand -base64 32
```

**Example**:
```env
NEXTAUTH_SECRET=your-super-secret-key-at-least-32-characters-long
```

⚠️ **Security**:
- Use a strong, unique secret in production
- Never commit this value to version control
- Rotate periodically for enhanced security

---

### NEXTAUTH_URL

**Description**: The canonical URL of your application (used by NextAuth for callbacks).

**Required**: ✅ Yes (when `AUTH_STRATEGY=session`)

**Format**: Full URL including protocol

**Example**:
```env
# Local development
NEXTAUTH_URL=http://localhost:3000

# Production
NEXTAUTH_URL=https://your-domain.com
```

⚠️ **Important**: Always use HTTPS in production!

---

### NEXT_PUBLIC_API_URL

**Description**: Base URL of the backend REST API.

**Required**: ✅ Yes

**Format**: Full URL including protocol

**Example**:
```env
# Local development
NEXT_PUBLIC_API_URL=http://localhost:4000/api

# Production
NEXT_PUBLIC_API_URL=https://api.your-domain.com/api
```

⚠️ **Important**: Always use HTTPS in production!

---

### NEXT_PUBLIC_APP_NAME

**Description**: Display name shown in the UI and page titles.

**Required**: No (has default)

**Default**: `"ProApp"`

**Example**:
```env
NEXT_PUBLIC_APP_NAME=MyApp
```

---

### NEXT_PUBLIC_APP_URL

**Description**: Canonical public URL of this application (used for OG tags, etc.).

**Required**: ✅ Yes

**Format**: Full URL including protocol

**Example**:
```env
# Local development
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Production
NEXT_PUBLIC_APP_URL=https://your-domain.com
```

⚠️ **Important**: Always use HTTPS in production!

---

## Environment Variable Precedence

Next.js loads environment variables in this order (later files override earlier ones):

1. `.env`
2. `.env.local`
3. `.env.development` / `.env.production` / `.env.test`
4. `.env.development.local` / `.env.production.local` / `.env.test.local`

## Client vs Server Environment Variables

| Prefix | Available On | Example |
|--------|--------------|---------|
| `NEXT_PUBLIC_*` | Client + Server | `NEXT_PUBLIC_API_URL` |
| No prefix | Server Only | `AUTH_STRATEGY`, `NEXTAUTH_SECRET` |

**Important**: Environment variables without the `NEXT_PUBLIC_` prefix are only available on the server side and are not exposed to the browser.

## Validation

The framework validates environment variables at startup using Zod schemas defined in `src/lib/env.ts`.

**Validation Rules**:
- `AUTH_STRATEGY` must be either `"session"` or `"token"`
- `NEXTAUTH_SECRET` must be at least 32 characters when `AUTH_STRATEGY=session`
- All URLs must be valid URL format
- Required variables must be present

If validation fails, the application will throw a `ZodError` with detailed information about what's wrong.

## Production Deployment

### Vercel

1. Go to your project settings in Vercel
2. Navigate to "Environment Variables"
3. Add each variable from `.env.production.example`
4. Deploy

### AWS / Other Cloud Providers

Use your cloud provider's environment variable injection mechanism. Refer to their documentation for specific instructions.

### Docker

Pass environment variables via:
- Docker Compose `environment` section
- Docker CLI `-e` flags
- `.env` file with `--env-file` flag

Example:
```bash
docker run -e AUTH_STRATEGY=session -e NEXTAUTH_SECRET=your-secret your-image
```

## Troubleshooting

### Error: "NEXTAUTH_SECRET must be present and at least 32 characters"

**Cause**: `AUTH_STRATEGY` is set to `"session"` but `NEXTAUTH_SECRET` is missing or too short.

**Solution**: 
1. Ensure `NEXTAUTH_SECRET` is set in your `.env.local` or `.env.production` file
2. Verify it's at least 32 characters long
3. Restart the development server

### Error: "Invalid URL"

**Cause**: A URL environment variable is not a valid URL format.

**Solution**: Ensure all URL variables include the protocol (e.g., `http://` or `https://`)

### Environment variables not loading

**Possible causes**:
1. File is not named correctly (must be `.env.local` or `.env.production`)
2. File is in the wrong location (must be in project root)
3. Server needs restart after changing env vars

**Solution**:
1. Verify file name and location
2. Restart the development server
3. Check for syntax errors in the `.env` file

## Security Best Practices

1. **Never commit secrets to version control**
   - Use `.gitignore` to exclude `.env.local` and `.env.production`
   - Use example files (`.env.*.example`) as templates

2. **Use strong secrets**
   - Generate `NEXTAUTH_SECRET` with `openssl rand -base64 32`
   - Use unique secrets for each environment

3. **Rotate secrets periodically**
   - Change `NEXTAUTH_SECRET` regularly
   - Update secrets when team members leave

4. **Use HTTPS in production**
   - All URLs should use `https://` protocol
   - Never use `http://` in production

5. **Limit access to production secrets**
   - Use your hosting platform's secret management
   - Restrict access to production environment variables
