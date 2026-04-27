This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Next.js Pro Framework

A professional, company-grade Next.js boilerplate with **pluggable dual-authentication strategy** - switch between session-based (NextAuth.js) and token-based authentication with a single environment variable.

## Features

- 🔐 **Dual Auth Strategy** - Session-based (NextAuth.js) or Token-based (JWT + localStorage)
- 🎨 **Modern UI** - Tailwind CSS + Radix UI components
- 📦 **State Management** - Zustand for global auth and UI state
- 🛡️ **Type-Safe** - Full TypeScript with strict mode
- 🧪 **Testing Ready** - Jest + React Testing Library + fast-check for property-based testing
- 📱 **Responsive** - Mobile-first design with dashboard shell
- 🎯 **30+ UI Components** - Professional, accessible, production-ready components

## UI Components

This framework includes a comprehensive UI component library with **30+ professional components** built with Radix UI and Tailwind CSS.

**Component Categories:**
- 📝 **Form Components** (9): Button, Input, Textarea, Label, Checkbox, RadioGroup, Select, Switch, Slider
- 🎨 **Layout Components** (4): Card, Separator, Tabs, Accordion
- 🧭 **Navigation Components** (2): Breadcrumb, Pagination
- 📊 **Data Display Components** (5): Table, Badge, Avatar, Progress, Skeleton
- 💬 **Feedback Components** (3): Alert, Toast, Spinner
- 🪟 **Overlay Components** (6): Dialog, Sheet, Modal, Popover, Tooltip, DropdownMenu
- 🔧 **Utility Components** (1): Collapsible

For detailed documentation, examples, and best practices, see [UI_COMPONENTS.md](./UI_COMPONENTS.md).

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Copy `.env.local.example` to `.env.local` and configure your environment variables:

```bash
cp .env.local.example .env.local
```

The `.env.local` file has been pre-configured with working defaults for local development.

**Mock Mode (Default):**

The framework comes with **mock data enabled by default** (`USE_MOCK_DATA=true`), allowing you to start developing immediately without a backend API.

**Test Login Credentials:**

| Email | Password | Role |
|-------|----------|------|
| `admin@example.com` | `admin123` | Admin |
| `user@example.com` | `user123` | User |
| `moderator@example.com` | `moderator123` | Moderator |
| `test@test.com` | `test123` | User |

**For Production:**

Copy `.env.production.example` to `.env.production` and configure your production values:

```bash
cp .env.production.example .env.production
```

⚠️ **Important Production Security Notes:**
- Never commit `.env.production` to version control (it's already in `.gitignore`)
- Set `USE_MOCK_DATA=false` in production
- Use your hosting platform's environment variable injection (Vercel, AWS, etc.)
- Generate a strong `NEXTAUTH_SECRET`: `openssl rand -base64 32`
- Always use HTTPS URLs in production
- Replace all placeholder values with actual production values

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Authentication Strategy Switching

### How It Works

The framework uses a **factory pattern** to provide a unified `IAuthClient` interface regardless of the underlying authentication mechanism. Switching strategies requires **zero code changes** - just update your `.env.local` file.

For detailed information about all environment variables, see [ENVIRONMENT_VARIABLES.md](./ENVIRONMENT_VARIABLES.md).

For detailed information about the mock data system, see [MOCK_DATA_SYSTEM.md](./MOCK_DATA_SYSTEM.md).

### Session-Based Authentication (Default)

Uses NextAuth.js with server-side session cookies.

**Configuration:**
```env
AUTH_STRATEGY=session
NEXTAUTH_SECRET=your-32-char-secret-here
NEXTAUTH_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

**When to use:**
- Traditional server-side session management
- OAuth providers (Google, GitHub, etc.)
- Server-rendered pages with session data

### Token-Based Authentication

Uses JWT tokens stored in memory (Zustand) + secure cookies for middleware.

**Configuration:**
```env
AUTH_STRATEGY=token
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

**When to use:**
- Stateless API backends
- Mobile app + web app sharing the same backend
- Microservices architecture

### Switching Between Strategies

1. Open `.env.local`
2. Change `AUTH_STRATEGY` to either `"session"` or `"token"`
3. If switching to `"session"`, ensure `NEXTAUTH_SECRET` is set (≥32 characters)
4. Restart the dev server
5. That's it! No code changes required.

**What happens automatically:**
- ✅ Auth client factory returns the correct implementation
- ✅ Middleware validates credentials using the correct strategy
- ✅ Login/logout flows adapt to the active strategy
- ✅ API calls include proper authentication headers

## Protected Routes

The middleware automatically protects these route patterns:

- `/dashboard` - Main dashboard
- `/dashboard/profile` - User profile page
- `/dashboard/settings` - User settings page
- `/dashboard/*` - Any other dashboard routes
- `/api/protected/*` - Protected API endpoints

The matcher pattern `/dashboard/:path*` covers all nested routes under `/dashboard/`.

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── (auth)/            # Auth pages (login)
│   ├── (marketing)/       # Public pages (landing)
│   ├── dashboard/         # Protected dashboard pages
│   └── api/               # API routes
├── components/            # React components
│   ├── auth/             # Auth-related components
│   ├── dashboard/        # Dashboard components
│   ├── landing/          # Landing page components
│   └── ui/               # Shared UI primitives
├── lib/                   # Core libraries
│   ├── auth/             # Auth clients and strategies
│   ├── api/              # HTTP client (Axios)
│   └── stores/           # Zustand stores
├── hooks/                 # Custom React hooks
├── types/                 # TypeScript type definitions
└── config/                # App configuration
```

## Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch
```

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
