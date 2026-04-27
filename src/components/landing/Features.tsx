const features = [
  {
    icon: '🔷',
    title: 'TypeScript',
    description:
      'Strict TypeScript throughout — from API responses to Zustand stores. Catch bugs at compile time, not in production.',
  },
  {
    icon: '🎨',
    title: 'Tailwind CSS',
    description:
      'Utility-first styling with Tailwind v4. Zero unused CSS in production thanks to built-in purging.',
  },
  {
    icon: '🔐',
    title: 'Dual Auth',
    description:
      'Switch between NextAuth session-based and token-based auth with a single environment variable. No code changes required.',
  },
  {
    icon: '🗃️',
    title: 'Zustand Stores',
    description:
      'Lightweight global state with Zustand. Auth store, UI store, and a clean pattern for adding your own.',
  },
  {
    icon: '⚡',
    title: 'Next.js 16',
    description:
      'Built on the latest Next.js App Router with React Server Components, async Request APIs, and edge-ready middleware.',
  },
  {
    icon: '🚀',
    title: 'Production Ready',
    description:
      'Middleware route guards, Axios interceptors with token refresh, Zod env validation, and a scalable folder structure.',
  },
]

export function Features() {
  return (
    <section id="features" className="bg-white py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-6">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
            Everything you need to ship
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-gray-500">
            Carefully chosen defaults so you can focus on your product, not your boilerplate.
          </p>
        </div>

        <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="rounded-xl border border-gray-100 bg-gray-50 p-6 transition hover:shadow-md"
            >
              <div className="mb-4 text-3xl">{feature.icon}</div>
              <h3 className="mb-2 text-lg font-semibold text-gray-900">{feature.title}</h3>
              <p className="text-sm leading-relaxed text-gray-500">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
