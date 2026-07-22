import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { api } from '@/services/api'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Separator } from '@/components/ui/separator'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { useAuth } from '@/contexts/AuthContext'
import { DashboardSkeleton } from '@/components/shared/PageSkeleton'
import {
  Users,
  Building2,
  Handshake,
  CalendarCheck,
  DollarSign,
  Timer,
  Activity,
  ArrowUpRight,
  ChevronRight,
  Clock,
} from 'lucide-react'

const stageLabels: Record<string, string> = {
  INQUIRY: 'Inquiry',
  QUALIFICATION: 'Qualification',
  PROPERTY_VISIT: 'Property Visit',
  OFFER: 'Offer',
  NEGOTIATION: 'Negotiation',
  BOOKING: 'Booking',
  CLOSED_WON: 'Closed Won',
  CLOSED_LOST: 'Closed Lost',
}

const statusColors: Record<string, string> = {
  NEW: 'bg-blue-500/10 text-blue-600',
  CONTACTED: 'bg-yellow-500/10 text-yellow-600',
  QUALIFIED: 'bg-purple-500/10 text-purple-600',
  SITE_VISIT_SCHEDULED: 'bg-indigo-500/10 text-indigo-600',
  NEGOTIATION: 'bg-orange-500/10 text-orange-600',
  CONVERTED: 'bg-green-500/10 text-green-600',
  LOST: 'bg-red-500/10 text-red-600',
}

const statusBarColors: Record<string, string> = {
  NEW: 'bg-blue-500',
  CONTACTED: 'bg-yellow-500',
  QUALIFIED: 'bg-purple-500',
  SITE_VISIT_SCHEDULED: 'bg-indigo-500',
  NEGOTIATION: 'bg-orange-500',
  CONVERTED: 'bg-green-500',
  LOST: 'bg-red-500',
}

const stageColors: Record<string, string> = {
  INQUIRY: 'bg-sky-500',
  QUALIFICATION: 'bg-violet-500',
  PROPERTY_VISIT: 'bg-indigo-500',
  OFFER: 'bg-amber-500',
  NEGOTIATION: 'bg-orange-500',
  BOOKING: 'bg-emerald-500',
  CLOSED_WON: 'bg-green-500',
  CLOSED_LOST: 'bg-red-500',
}

function getGreeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

function formatRelativeTime(dateString: string) {
  const now = Date.now()
  const date = new Date(dateString).getTime()
  const diffMs = now - date
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffMins < 1) return 'Just now'
  if (diffMins < 60) return `${diffMins}m ago`
  if (diffHours < 24) return `${diffHours}h ago`
  if (diffDays < 7) return `${diffDays}d ago`
  return new Date(dateString).toLocaleDateString()
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: "easeOut" as const },
  },
}

export function Dashboard() {
  const { user } = useAuth()
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: () => api.dashboard.stats(),
  })

  const { data: charts } = useQuery({
    queryKey: ['dashboard-charts'],
    queryFn: () => api.dashboard.charts(),
  })

  const greeting = getGreeting()

  const kpis = [
    { label: 'Total Leads', value: stats?.totalLeads ?? 0, icon: Users, color: 'text-blue-600', bg: 'bg-blue-500/10' },
    { label: 'New Leads', value: stats?.newLeads ?? 0, icon: Activity, color: 'text-emerald-600', bg: 'bg-emerald-500/10' },
    { label: 'Active Deals', value: stats?.activeDeals ?? 0, icon: Handshake, color: 'text-purple-600', bg: 'bg-purple-500/10' },
    { label: 'Available Properties', value: stats?.availableProperties ?? 0, icon: Building2, color: 'text-orange-600', bg: 'bg-orange-500/10' },
    { label: 'Customers', value: stats?.totalCustomers ?? 0, icon: Users, color: 'text-indigo-600', bg: 'bg-indigo-500/10' },
    { label: 'Upcoming Visits', value: stats?.upcomingVisits ?? 0, icon: CalendarCheck, color: 'text-rose-600', bg: 'bg-rose-500/10' },
    { label: 'Today\'s Visits', value: stats?.todayVisits ?? 0, icon: Timer, color: 'text-cyan-600', bg: 'bg-cyan-500/10' },
    { label: 'Revenue Pipeline', value: `$${(stats?.revenuePipeline ?? 0).toLocaleString()}`, icon: DollarSign, color: 'text-green-600', bg: 'bg-green-500/10' },
  ]

  const dealsByStage = charts?.dealsByStage ?? []

  if (statsLoading && !stats) {
    return <DashboardSkeleton />
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" as const }}
      className="space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {greeting}, {user?.name}
          </p>
        </div>
        <Badge variant="secondary" className="gap-1.5 px-3 py-1.5 text-xs font-normal w-fit">
          <Clock className="h-3.5 w-3.5" />
          {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        </Badge>
      </div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid gap-4 grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
      >
        {kpis.map((kpi) => (
          <motion.div key={kpi.label} variants={itemVariants}>
            <Card className="border-border/50 shadow-sm hover:shadow-md transition-all duration-200 hover:border-border/80 group overflow-hidden">
              <CardContent className="p-4 lg:p-5">
                <div className="flex items-center justify-between">
                  <div className="space-y-1.5">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      {kpi.label}
                    </p>
                    {statsLoading ? (
                      <Skeleton className="h-7 w-20" />
                    ) : (
                      <div className="flex items-baseline gap-2">
                        <p className="text-xl lg:text-2xl font-bold tracking-tight">{kpi.value}</p>
                        <span className="flex items-center text-[10px] font-medium text-emerald-600/70">
                          <ArrowUpRight className="h-3 w-3" />
                        </span>
                      </div>
                    )}
                  </div>
                  <div className={`h-10 w-10 rounded-lg ${kpi.bg} flex items-center justify-center transition-all duration-200 group-hover:scale-110 group-hover:shadow-sm`}>
                    <kpi.icon className={`h-5 w-5 ${kpi.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.4 }}
        >
          <Card className="border-border/50 shadow-sm h-full">
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="text-base font-semibold">Deal Pipeline</CardTitle>
              <Link
                to="/deals"
                className="text-xs text-muted-foreground hover:text-primary transition-colors flex items-center gap-0.5"
              >
                View all
                <ChevronRight className="h-3 w-3" />
              </Link>
            </CardHeader>
            <CardContent>
              {dealsByStage.length === 0 ? (
                <p className="text-sm text-muted-foreground py-2">No deals data available</p>
              ) : (
                <div className="space-y-4">
                  {dealsByStage.slice(0, 8).map((stage: any) => {
                    const maxCount = Math.max(...dealsByStage.map((s: any) => s._count))
                    const stageColor = stageColors[stage.stage] || 'bg-primary'
                    return (
                      <div key={stage.stage} className="space-y-1.5">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground font-medium">
                            {stageLabels[stage.stage] || stage.stage}
                          </span>
                          <span className="font-semibold text-sm tabular-nums">{stage._count}</span>
                        </div>
                        <div className="h-2 bg-muted/40 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${(stage._count / maxCount) * 100}%` }}
                            transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" as const }}
                            className={`h-full rounded-full ${stageColor}`}
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.4 }}
        >
          <Card className="border-border/50 shadow-sm h-full">
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="text-base font-semibold">Lead Status Breakdown</CardTitle>
              <Link
                to="/leads"
                className="text-xs text-muted-foreground hover:text-primary transition-colors flex items-center gap-0.5"
              >
                View all
                <ChevronRight className="h-3 w-3" />
              </Link>
            </CardHeader>
            <CardContent>
              {charts?.leadsByStatus?.length === 0 ? (
                <p className="text-sm text-muted-foreground py-2">No leads data available</p>
              ) : (
                <div className="space-y-4">
                  {charts?.leadsByStatus?.map((item: any) => {
                    const maxCount = Math.max(...(charts?.leadsByStatus?.map((s: any) => s._count) || [1]))
                    const barWidth = (item._count / maxCount) * 100
                    const barColor = statusBarColors[item.status] || 'bg-gray-500'
                    return (
                      <div key={item.status} className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <Badge
                            variant="secondary"
                            className={`${statusColors[item.status] || 'bg-gray-500/10 text-gray-600'} border-none text-xs font-medium`}
                          >
                            {item.status.replace(/_/g, ' ')}
                          </Badge>
                          <span className="text-sm font-semibold tabular-nums">{item._count}</span>
                        </div>
                        <div className="h-2 bg-muted/30 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${barWidth}%` }}
                            transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" as const }}
                            className={`h-full rounded-full ${barColor}`}
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.4 }}
      >
        <Card className="border-border/50 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base font-semibold">Recent Activity</CardTitle>
            <Link
              to="/leads"
              className="text-xs text-muted-foreground hover:text-primary transition-colors flex items-center gap-0.5"
            >
              View all
              <ChevronRight className="h-3 w-3" />
            </Link>
          </CardHeader>
          <CardContent>
            {charts?.recentActivities?.length === 0 ? (
              <p className="text-sm text-muted-foreground py-2">No recent activity</p>
            ) : (
              <div className="space-y-0">
                {charts?.recentActivities?.slice(0, 8).map((activity: any, idx: number) => {
                  const initials = activity.user?.name
                    ? activity.user.name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)
                    : '??'
                  return (
                    <div key={activity.id}>
                      <motion.div
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.45 + idx * 0.05, duration: 0.3 }}
                        className="flex items-start gap-3 py-3"
                      >
                        <Avatar className="h-8 w-8 shrink-0 border border-border/50">
                          <AvatarFallback className="text-[10px] font-medium bg-muted text-muted-foreground">
                            {initials}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-foreground/90 leading-snug">{activity.description}</p>
                          <div className="flex items-center gap-2 mt-1">
                            {activity.user && (
                              <span className="text-xs font-medium text-muted-foreground">{activity.user.name}</span>
                            )}
                            <span className="text-[10px] text-muted-foreground/60">&bull;</span>
                            <span className="text-xs text-muted-foreground/70">
                              {formatRelativeTime(activity.createdAt)}
                            </span>
                          </div>
                        </div>
                      </motion.div>
                      {idx < Math.min(charts?.recentActivities?.length ?? 0, 8) - 1 && (
                        <Separator className="bg-border/30" />
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  )
}
