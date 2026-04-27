'use client'

import { usePathname } from 'next/navigation'
import { Header } from './Header'

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  // Determine page title based on pathname
  const getTitle = () => {
    if (pathname === '/dashboard') return 'Dashboard'
    if (pathname === '/dashboard/profile') return 'Profile'
    if (pathname === '/dashboard/settings') return 'Settings'
    return 'Dashboard'
  }

  return (
    <>
      <Header title={getTitle()} />
      <main className="flex-1 overflow-y-auto bg-gray-50 p-6">
        {children}
      </main>
    </>
  )
}
