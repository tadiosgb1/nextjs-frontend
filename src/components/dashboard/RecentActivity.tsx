import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

type ActivityItem = {
  id: string
  timestamp: string
  description: string
  badge: {
    label: string
    variant: 'default' | 'success' | 'warning' | 'error' | 'info'
  }
}

const mockActivities: ActivityItem[] = [
  {
    id: '1',
    timestamp: '2 minutes ago',
    description: 'User logged in from new device',
    badge: { label: 'Security', variant: 'info' },
  },
  {
    id: '2',
    timestamp: '15 minutes ago',
    description: 'Profile updated successfully',
    badge: { label: 'Profile', variant: 'success' },
  },
  {
    id: '3',
    timestamp: '1 hour ago',
    description: 'Password change requested',
    badge: { label: 'Security', variant: 'warning' },
  },
  {
    id: '4',
    timestamp: '3 hours ago',
    description: 'New session started',
    badge: { label: 'Activity', variant: 'default' },
  },
]

export function RecentActivity() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {mockActivities.map((activity) => (
            <div
              key={activity.id}
              className="flex items-start justify-between gap-4 pb-4 border-b border-gray-100 last:border-0 last:pb-0"
            >
              <div className="flex-1">
                <p className="text-sm text-gray-900">{activity.description}</p>
                <p className="text-xs text-gray-500 mt-1">{activity.timestamp}</p>
              </div>
              <Badge variant={activity.badge.variant}>{activity.badge.label}</Badge>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
