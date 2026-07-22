import { type LucideIcon, Inbox } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface EmptyStateProps {
  icon?: LucideIcon
  title: string
  description?: string
  action?: {
    label: string
    onClick: () => void
  }
  className?: string
}

export function EmptyState({ icon: Icon = Inbox, title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-center justify-center py-16 px-4 animate-fade-in', className)}>
      <div className="h-20 w-20 rounded-2xl bg-muted flex items-center justify-center mb-6 ring-1 ring-border/50">
        <Icon className="h-10 w-10 text-muted-foreground/40" />
      </div>
      <h3 className="text-lg font-semibold text-foreground mb-2">{title}</h3>
      {description && <p className="text-sm text-muted-foreground text-center max-w-sm mb-6 leading-relaxed">{description}</p>}
      {action && (
        <Button size="default" onClick={action.onClick} className="shadow-sm">
          {action.label}
        </Button>
      )}
    </div>
  )
}
