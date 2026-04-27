import { StatsCard } from '@/components/dashboard/StatsCard'
import { RecentActivity } from '@/components/dashboard/RecentActivity'

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          label="Total Users"
          value="2,543"
          trend={{ value: 12.5, isPositive: true }}
          icon="Users"
        />
        <StatsCard
          label="Revenue"
          value="$45,231"
          trend={{ value: 8.2, isPositive: true }}
          icon="DollarSign"
        />
        <StatsCard
          label="Active Sessions"
          value="1,234"
          trend={{ value: 3.1, isPositive: false }}
          icon="Activity"
        />
        <StatsCard
          label="Conversion Rate"
          value="3.24%"
          trend={{ value: 0.5, isPositive: true }}
          icon="TrendingUp"
        />
      </div>

      {/* Recent Activity */}
      <RecentActivity />
    </div>
  )
}
