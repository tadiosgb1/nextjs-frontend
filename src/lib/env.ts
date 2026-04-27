import { z } from 'zod'

const envSchema = z
  .object({
    AUTH_STRATEGY: z.enum(['session', 'token']).default('session'),
    USE_MOCK_DATA: z.enum(['true', 'false']).default('true'),
    NEXTAUTH_SECRET: z.string().min(32).optional(),
    NEXTAUTH_URL: z.string().url().optional(),
    NEXT_PUBLIC_API_URL: z.string().url(),
    NEXT_PUBLIC_APP_NAME: z.string().default('ProApp'),
    NEXT_PUBLIC_APP_URL: z.string().url(),
  })
  .refine(
    (data) => {
      if (data.AUTH_STRATEGY === 'session') {
        return (
          data.NEXTAUTH_SECRET !== undefined &&
          data.NEXTAUTH_SECRET.length >= 32
        )
      }
      return true
    },
    {
      message:
        'NEXTAUTH_SECRET must be present and at least 32 characters when AUTH_STRATEGY=session',
      path: ['NEXTAUTH_SECRET'],
    }
  )

export type Env = z.infer<typeof envSchema>

// Helper to check if we're on the server side
const isServer = typeof window === 'undefined'

// Parse environment variables
// On client side, only NEXT_PUBLIC_* vars are available
// On server side, all env vars are available
function getEnv(): Env {
  // On client side, we only validate public env vars
  // Server-only vars will be undefined, which is fine for client-side validation
  const envData = {
    AUTH_STRATEGY: process.env.AUTH_STRATEGY,
    USE_MOCK_DATA: process.env.USE_MOCK_DATA,
    NEXTAUTH_SECRET: process.env.NEXTAUTH_SECRET,
    NEXTAUTH_URL: process.env.NEXTAUTH_URL,
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
    NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
  }

  // On client side, skip the NEXTAUTH_SECRET validation since it's server-only
  if (!isServer) {
    // Client-side: only validate public vars
    const clientEnvSchema = z.object({
      AUTH_STRATEGY: z.enum(['session', 'token']).default('session'),
      USE_MOCK_DATA: z.enum(['true', 'false']).default('true'),
      NEXT_PUBLIC_API_URL: z.string().url(),
      NEXT_PUBLIC_APP_NAME: z.string().default('ProApp'),
      NEXT_PUBLIC_APP_URL: z.string().url(),
    })
    
    const clientEnv = clientEnvSchema.parse(envData)
    
    // Return with server vars as undefined (they'll be validated on server)
    return {
      ...clientEnv,
      NEXTAUTH_SECRET: undefined,
      NEXTAUTH_URL: undefined,
    }
  }

  // Server-side: full validation
  return envSchema.parse(envData)
}

export const env = getEnv()
