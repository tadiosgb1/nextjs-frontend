import { Sidebar } from '@/components/dashboard/Sidebar'
import { DashboardShell } from '@/components/dashboard/DashboardShell'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      
      <div className="flex-1 flex flex-col lg:ml-64">
        <DashboardShell>{children}</DashboardShell>
      </div>
    </div>
  )
}
