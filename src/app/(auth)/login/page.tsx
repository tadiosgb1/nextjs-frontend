import { LoginForm } from '@/components/auth/LoginForm'
import { siteConfig } from '@/config/site'

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>
}) {
  // Await searchParams per Next.js 16 async Request APIs
  await searchParams

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 px-4">
      {/* Subtle radial glow */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div className="h-[600px] w-[600px] rounded-full bg-blue-600/10 blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        {/* Card */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur-sm">
          {/* Logo / brand */}
          <div className="mb-8 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 text-white text-xl font-bold shadow-lg">
              {siteConfig.name.charAt(0)}
            </div>
            <h1 className="text-2xl font-bold text-white">{siteConfig.name}</h1>
            <p className="mt-1 text-sm text-slate-400">Sign in to your account</p>
          </div>

          <LoginForm />
        </div>
      </div>
    </div>
  )
}
