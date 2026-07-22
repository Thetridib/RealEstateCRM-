import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

const statusColorMap: Record<string, string> = {
  NEW: 'bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-400',
  CONTACTED: 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400',
  QUALIFIED: 'bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-400',
  SITE_VISIT_SCHEDULED: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-400',
  NEGOTIATION: 'bg-orange-100 text-orange-700 dark:bg-orange-500/15 dark:text-orange-400',
  CONVERTED: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400',
  LOST: 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400',
  AVAILABLE: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400',
  RESERVED: 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400',
  SOLD: 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400',
  SCHEDULED: 'bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-400',
  COMPLETED: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400',
  CANCELLED: 'bg-gray-100 text-gray-700 dark:bg-gray-500/15 dark:text-gray-400',
  RESCHEDULED: 'bg-orange-100 text-orange-700 dark:bg-orange-500/15 dark:text-orange-400',
  INQUIRY: 'bg-slate-100 text-slate-700 dark:bg-slate-500/15 dark:text-slate-400',
  QUALIFICATION: 'bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-400',
  PROPERTY_VISIT: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-400',
  OFFER: 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400',
  BOOKING: 'bg-teal-100 text-teal-700 dark:bg-teal-500/15 dark:text-teal-400',
  CLOSED_WON: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400',
  CLOSED_LOST: 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400',
  PENDING: 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400',
  IN_PROGRESS: 'bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-400',
  URGENT: 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400',
  HIGH: 'bg-orange-100 text-orange-700 dark:bg-orange-500/15 dark:text-orange-400',
  MEDIUM: 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400',
  LOW: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400',
}

interface StatusBadgeProps {
  status: string
  className?: string
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const colorClass = statusColorMap[status] || ''
  return (
    <Badge variant="secondary" className={cn(colorClass, 'border-none font-medium', className)}>
      {status.replace(/_/g, ' ')}
    </Badge>
  )
}
