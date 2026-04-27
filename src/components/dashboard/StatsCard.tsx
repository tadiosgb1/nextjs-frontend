import { Card, CardContent } from '@/components/ui/card'
import * as Icons from 'lucide-react'
import { cn } from '@/lib/utils'

interface StatsCardProps {
  label: string
  value: string | number
  trend?: {
    value: number
    isPositive: boolean
  }
  icon?: string
}

export function StatsCard({ label, value, trend, icon }: StatsCardProps) {
  const Icon = icon ? (Icons[icon as keyof typeof Icons] as React.ComponentType<{ className?: string }>) : null

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <p className="text-sm font-medium text-gray-600">{label}</p>
            <p className="text-2xl font-bold text-gray-900 mt-2">{value}</p>
            {trend && (
              <p
                className={cn(
                  'text-sm mt-2 flex items-center gap-1',
                  trend.isPositive ? 'text-green-600' : 'text-red-600'
                )}
              >
                <span>{trend.isPositive ? '↑' : '↓'}</span>
                <span>{Math.abs(trend.value)}%</span>
              </p>
            )}
          </div>
          {Icon && (
            <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center">
              <Icon className="w-6 h-6 text-blue-600" />
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
