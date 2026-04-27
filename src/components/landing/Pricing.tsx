import Link from 'next/link'

const tiers = [
  {
    name: 'Starter',
    price: 'Free',
    description: 'Perfect for side projects and personal use.',
    features: [
      'Full source code',
      'Session & token auth',
      'Zustand stores',
      'Community support',
    ],
    cta: 'Get started',
    href: '/login',
    highlighted: false,
  },
  {
    name: 'Pro',
    price: '$29',
    period: '/mo',
    description: 'For teams building production applications.',
    features: [
      'Everything in Starter',
      'Priority support',
      'Advanced dashboard components',
      'Role-based access control',
      'Analytics integration',
      'Monthly updates',
    ],
    cta: 'Start free trial',
    href: '/login',
    highlighted: true,
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    description: 'Tailored solutions for large organisations.',
    features: [
      'Everything in Pro',
      'Dedicated support',
      'Custom integrations',
      'SLA guarantee',
      'On-premise deployment',
      'Security audit',
    ],
    cta: 'Contact us',
    href: 'mailto:hello@example.com',
    highlighted: false,
  },
]

export function Pricing() {
  return (
    <section id="pricing" className="bg-gray-50 py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-6">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
            Simple, transparent pricing
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-lg text-gray-500">
            Start for free, scale when you&apos;re ready.
          </p>
        </div>

        <div className="mt-16 grid gap-8 sm:grid-cols-3">
          {tiers.map((tier) => (
            <div
              key={tier.name}
              className={`relative flex flex-col rounded-2xl p-8 ${
                tier.highlighted
                  ? 'bg-blue-600 text-white shadow-2xl ring-2 ring-blue-600'
                  : 'bg-white text-gray-900 shadow-sm ring-1 ring-gray-200'
              }`}
            >
              {tier.highlighted && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-amber-400 px-3 py-0.5 text-xs font-bold text-amber-900">
                  Most popular
                </span>
              )}

              <div className="mb-6">
                <h3 className={`text-lg font-semibold ${tier.highlighted ? 'text-white' : 'text-gray-900'}`}>
                  {tier.name}
                </h3>
                <div className="mt-2 flex items-baseline gap-1">
                  <span className="text-4xl font-extrabold">{tier.price}</span>
                  {tier.period && (
                    <span className={`text-sm ${tier.highlighted ? 'text-blue-200' : 'text-gray-500'}`}>
                      {tier.period}
                    </span>
                  )}
                </div>
                <p className={`mt-2 text-sm ${tier.highlighted ? 'text-blue-100' : 'text-gray-500'}`}>
                  {tier.description}
                </p>
              </div>

              <ul className="mb-8 flex-1 space-y-3">
                {tier.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-2 text-sm">
                    <span className={tier.highlighted ? 'text-blue-200' : 'text-blue-600'}>✓</span>
                    <span className={tier.highlighted ? 'text-blue-50' : 'text-gray-600'}>{feature}</span>
                  </li>
                ))}
              </ul>

              <Link
                href={tier.href}
                className={`inline-flex items-center justify-center rounded-lg px-6 py-3 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 ${
                  tier.highlighted
                    ? 'bg-white text-blue-600 hover:bg-blue-50 focus-visible:ring-white'
                    : 'bg-blue-600 text-white hover:bg-blue-700 focus-visible:ring-blue-500'
                }`}
              >
                {tier.cta}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
