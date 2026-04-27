import { create } from 'zustand'

type NotificationType = 'success' | 'error' | 'info' | 'warning'

type Notification = {
  id: string
  type: NotificationType
  message: string
  duration?: number
}

interface UIState {
  sidebarOpen: boolean
  theme: 'light' | 'dark' | 'system'
  notifications: Notification[]
}

interface UIActions {
  toggleSidebar(): void
  setSidebarOpen(open: boolean): void
  setTheme(theme: UIState['theme']): void
  addNotification(n: Omit<Notification, 'id'>): void
  removeNotification(id: string): void
}

type UIStore = UIState & UIActions

export const useUIStore = create<UIStore>((set) => ({
  sidebarOpen: true,
  theme: 'system',
  notifications: [],

  toggleSidebar() {
    set((state) => ({ sidebarOpen: !state.sidebarOpen }))
  },

  setSidebarOpen(open) {
    set({ sidebarOpen: open })
  },

  setTheme(theme) {
    set({ theme })
  },

  addNotification(n) {
    const id = crypto.randomUUID()
    set((state) => ({
      notifications: [...state.notifications, { ...n, id }],
    }))
  },

  removeNotification(id) {
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
    }))
  },
}))
