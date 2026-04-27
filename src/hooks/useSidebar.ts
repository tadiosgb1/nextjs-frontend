'use client'

import { useUIStore } from '@/lib/stores/ui.store'

export function useSidebar() {
  const sidebarOpen = useUIStore((s) => s.sidebarOpen)
  const toggleSidebar = useUIStore((s) => s.toggleSidebar)
  const setSidebarOpen = useUIStore((s) => s.setSidebarOpen)

  return { sidebarOpen, toggleSidebar, setSidebarOpen }
}
