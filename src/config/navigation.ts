export type NavItem = {
  label: string
  href: string
  icon: string
}

export const navItems: NavItem[] = [
  { label: 'Dashboard', href: '/dashboard', icon: 'LayoutDashboard' },
  { label: 'Profile', href: '/dashboard/profile', icon: 'User' },
  { label: 'Settings', href: '/dashboard/settings', icon: 'Settings' },
]
