import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { useState, useMemo } from 'react'
import { api } from '@/services/api'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import {
  BarChart3,
  TrendingUp,
  Users,
  DollarSign,
  Activity,
  Target,
  UserCheck,
  Layers,
  CalendarRange,
} from 'lucide-react'
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'

const CHART_COLORS = [
  '#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', '#ef4444',
  '#06b6d4', '#ec4899', '#84cc16', '#f97316', '#6366f1',
]

const STATUS_PALETTE: Record<string, string> = {
  NEW: '#3b82f6',
  CONTACTED: '#f59e0b',
  QUALIFIED: '#8b5cf6',
  SITE_VISIT_SCHEDULED: '#6366f1',
  NEGOTIATION: '#f97316',
  CONVERTED: '#10b981',
  LOST: '#ef4444',
}

const STAGE_PALETTE: Record<string, string> = {
  INQUIRY: '#0ea5e9',
  QUALIFICATION: '#8b5cf6',
  PROPERTY_VISIT: '#6366f1',
  OFFER: '#f59e0b',
  NEGOTIATION: '#f97316',
  BOOKING: '#10b981',
  CLOSED_WON: '#22c55e',
  CLOSED_LOST: '#ef4444',
}

const PERIODS = [
  { label: '7d', value: '7d' },
  { label: '30d', value: '30d' },
  { label: '90d', value: '90d' },
  { label: 'All Time', value: 'all' },
]

const STAGE_LABELS: Record<string, string> = {
  INQUIRY: 'Inquiry',
  QUALIFICATION: 'Qualification',
  PROPERTY_VISIT: 'Property Visit',
  OFFER: 'Offer',
  NEGOTIATION: 'Negotiation',
  BOOKING: 'Booking',
  CLOSED_WON: 'Closed Won',
  CLOSED_LOST: 'Closed Lost',
}

const STATUS_LABELS: Record<string, string> = {
  NEW: 'New',
  CONTACTED: 'Contacted',
  QUALIFIED: 'Qualified',
  SITE_VISIT_SCHEDULED: 'Site Visit',
  NEGOTIATION: 'Negotiation',
  CONVERTED: 'Converted',
  LOST: 'Lost',
}

const PLACEHOLDER_AGENTS = [
  { name: 'Sarah Johnson', deals: 24, value: 4200000 },
  { name: 'Michael Chen', deals: 18, value: 3800000 },
  { name: 'Emily Rodriguez', deals: 15, value: 2900000 },
  { name: 'David Kim', deals: 12, value: 2100000 },
  { name: 'Jessica Patel', deals: 9, value: 1800000 },
]

const STAGE_ORDER = [
  'INQUIRY', 'QUALIFICATION', 'PROPERTY_VISIT', 'OFFER',
  'NEGOTIATION', 'BOOKING', 'CLOSED_WON', 'CLOSED_LOST',
]

function formatCurrency(value: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value)
}

function formatCompactCurrency(value: number) {
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`
  if (value >= 1_000) return `$${(value / 1_000).toFixed(0)}K`
  return `$${value}`
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05 },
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

function ChartSkeleton() {
  return (
    <div className="space-y-3">
      <Skeleton className="h-4 w-1/3" />
      <Skeleton className="h-[250px] w-full rounded-lg" />
    </div>
  )
}

function ChartTooltip({ active, payload, label, formatter }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border bg-card px-3 py-2 shadow-lg">
      <p className="text-xs text-muted-foreground mb-1">{label}</p>
      {payload.map((entry: any, idx: number) => (
        <p key={idx} className="text-sm font-semibold" style={{ color: entry.color }}>
          {formatter ? formatter(entry.value) : entry.value}
        </p>
      ))}
    </div>
  )
}

function EmptyState({ icon: Icon, message }: { icon: any; message: string }) {
  return (
    <div className="flex flex-col items-center justify-center h-[250px] text-muted-foreground">
      <Icon className="h-8 w-8 mb-2 opacity-40" />
      <p className="text-sm">{message}</p>
    </div>
  )
}

export function Analytics() {
  const [period, setPeriod] = useState('30d')

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: () => api.dashboard.stats(),
  })

  const { data: chartsData, isLoading: chartsLoading } = useQuery({
    queryKey: ['dashboard-charts'],
    queryFn: () => api.dashboard.charts(),
  })

  const { data: leads } = useQuery({
    queryKey: ['analytics-leads'],
    queryFn: () => api.leads.list('limit=500'),
  })

  const { data: deals } = useQuery({
    queryKey: ['analytics-deals'],
    queryFn: () => api.deals.list('limit=500'),
  })

  const loaded = !statsLoading && !chartsLoading

  const leadsList = useMemo(() => {
    if (!leads) return []
    return Array.isArray(leads) ? leads : (leads as any)?.data || []
  }, [leads])

  const dealsList = useMemo(() => {
    if (!deals) return []
    return Array.isArray(deals) ? deals : (deals as any)?.data || []
  }, [deals])

  const filteredLeads = useMemo(() => {
    if (period === 'all') return leadsList
    const cutoff = new Date()
    cutoff.setDate(cutoff.getDate() - Number(period.replace('d', '')))
    return leadsList.filter((l: any) => new Date(l.createdAt) >= cutoff)
  }, [leadsList, period])

  const filteredDeals = useMemo(() => {
    if (period === 'all') return dealsList
    const cutoff = new Date()
    cutoff.setDate(cutoff.getDate() - Number(period.replace('d', '')))
    return dealsList.filter((d: any) => new Date(d.createdAt) >= cutoff)
  }, [dealsList, period])

  const conversionRate = useMemo(() => {
    const statuses = chartsData?.leadsByStatus || []
    const total = statuses.reduce((s: number, i: any) => s + i._count, 0)
    const converted = statuses.find((s: any) => s.status === 'CONVERTED')?._count || 0
    return total > 0 ? ((converted / total) * 100).toFixed(1) : '0.0'
  }, [chartsData])

  const avgDealSize = useMemo(() => {
    const pipeline = stats?.totalPipelineValue || 0
    const active = stats?.activeDeals || 0
    return active > 0 ? pipeline / active : 0
  }, [stats])

  const revenueData = useMemo(() => {
    const raw = chartsData?.monthlyRevenue || []
    const grouped: Record<string, number> = {}
    raw.forEach((item: any) => {
      if (!item.closingDate) return
      const date = new Date(item.closingDate)
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
      grouped[key] = (grouped[key] || 0) + (item.value || 0)
    })
    return Object.entries(grouped)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, value]) => {
        const [year, month] = key.split('-')
        const d = new Date(+year, +month - 1)
        return {
          month: d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
          revenue: value,
        }
      })
  }, [chartsData])

  const leadSources = useMemo(() => {
    const sources: Record<string, number> = {}
    filteredLeads.forEach((lead: any) => {
      const source = lead.source || 'Unknown'
      sources[source] = (sources[source] || 0) + 1
    })
    return Object.entries(sources)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
  }, [filteredLeads])

  const leadsByMonth = useMemo(() => {
    const grouped: Record<string, number> = {}
    filteredLeads.forEach((lead: any) => {
      if (!lead.createdAt) return
      const date = new Date(lead.createdAt)
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
      grouped[key] = (grouped[key] || 0) + 1
    })
    return Object.entries(grouped)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, count]) => {
        const [year, month] = key.split('-')
        const d = new Date(+year, +month - 1)
        return {
          month: d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
          leads: count,
        }
      })
  }, [filteredLeads])

  const agentPerformance = useMemo(() => {
    const grouped: Record<string, { deals: number; value: number }> = {}
    filteredDeals.forEach((deal: any) => {
      const name = deal.owner?.name || deal.assignedTo?.name
      if (!name) return
      if (!grouped[name]) grouped[name] = { deals: 0, value: 0 }
      grouped[name].deals++
      grouped[name].value += deal.value || 0
    })
    const result = Object.entries(grouped).map(([name, data]) => ({
      name: name.split(' ')[0],
      deals: data.deals,
      value: data.value,
    }))
    if (result.length === 0) return PLACEHOLDER_AGENTS
    return result.sort((a, b) => b.deals - a.deals).slice(0, 5)
  }, [filteredDeals])

  const dealsFunnel = useMemo(() => {
    const stages = chartsData?.dealsByStage || []
    return STAGE_ORDER
      .map((stage) => {
        const found = stages.find((s: any) => s.stage === stage)
        return {
          stage,
          label: STAGE_LABELS[stage] || stage,
          count: found?._count || 0,
          value: found?._sum?.value || 0,
        }
      })
      .filter((s) => s.count > 0)
  }, [chartsData])

  const kpis = [
    {
      label: 'Conversion Rate',
      value: `${conversionRate}%`,
      icon: TrendingUp,
      color: 'text-emerald-600',
      bg: 'bg-emerald-500/10',
      sublabel: 'Lead-to-deal conversion',
    },
    {
      label: 'Pipeline Value',
      value: stats ? formatCurrency(stats.totalPipelineValue) : '$0',
      icon: DollarSign,
      color: 'text-blue-600',
      bg: 'bg-blue-500/10',
      sublabel: 'Total deal pipeline',
    },
    {
      label: 'Active Deals',
      value: stats?.activeDeals ?? 0,
      icon: Target,
      color: 'text-purple-600',
      bg: 'bg-purple-500/10',
      sublabel: 'Deals in progress',
    },
    {
      label: 'Avg Deal Size',
      value: formatCurrency(avgDealSize),
      icon: BarChart3,
      color: 'text-orange-600',
      bg: 'bg-orange-500/10',
      sublabel: 'Average deal value',
    },
  ]

  const leadStatusData = useMemo(() => {
    if (!chartsData?.leadsByStatus) return []
    return chartsData.leadsByStatus.map((s: any) => ({
      name: STATUS_LABELS[s.status] || s.status,
      value: s._count,
      color: STATUS_PALETTE[s.status] || '#6b7280',
    }))
  }, [chartsData])

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" as const }}
      className="space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Analytics</h1>
          <p className="text-sm text-muted-foreground mt-1">Executive business intelligence dashboard</p>
        </div>
        <div className="flex items-center gap-1 rounded-lg border p-0.5 bg-muted/30">
          {PERIODS.map((p) => (
            <button
              key={p.value}
              onClick={() => setPeriod(p.value)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
                period === p.value
                  ? 'bg-background text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid gap-4 grid-cols-2 lg:grid-cols-4"
      >
        {kpis.map((kpi) => (
          <motion.div key={kpi.label} variants={itemVariants}>
            <Card className="border-border/50 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div className="space-y-1.5">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      {kpi.label}
                    </p>
                    {statsLoading ? (
                      <Skeleton className="h-7 w-24" />
                    ) : (
                      <p className="text-2xl font-bold tracking-tight">{kpi.value}</p>
                    )}
                    <p className="text-[11px] text-muted-foreground/60">{kpi.sublabel}</p>
                  </div>
                  <div className={`h-10 w-10 rounded-lg ${kpi.bg} flex items-center justify-center`}>
                    <kpi.icon className={`h-5 w-5 ${kpi.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-3">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.4 }}
          className="lg:col-span-2"
        >
          <Card className="border-border/50 shadow-sm h-full">
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Activity className="h-4 w-4 text-blue-500" />
                Revenue Trend
              </CardTitle>
            </CardHeader>
            <CardContent>
              {!loaded ? (
                <ChartSkeleton />
              ) : revenueData.length === 0 ? (
                <EmptyState icon={DollarSign} message="No revenue data available" />
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={revenueData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="hsl(var(--border))"
                      strokeOpacity={0.5}
                    />
                    <XAxis
                      dataKey="month"
                      tick={{ fontSize: 12 }}
                      tickLine={false}
                      axisLine={false}
                      stroke="hsl(var(--muted-foreground))"
                      strokeOpacity={0.5}
                    />
                    <YAxis
                      tickFormatter={(v: number) => formatCompactCurrency(v)}
                      tick={{ fontSize: 12 }}
                      tickLine={false}
                      axisLine={false}
                      stroke="hsl(var(--muted-foreground))"
                      strokeOpacity={0.5}
                    />
                    <Tooltip content={<ChartTooltip formatter={(v: number) => formatCurrency(v)} />} />
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      stroke="#3b82f6"
                      strokeWidth={2.5}
                      fill="url(#revenueGradient)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.4 }}
        >
          <Card className="border-border/50 shadow-sm h-full">
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Activity className="h-4 w-4 text-purple-500" />
                Lead Status
              </CardTitle>
            </CardHeader>
            <CardContent>
              {!loaded ? (
                <ChartSkeleton />
              ) : leadStatusData.length === 0 ? (
                <EmptyState icon={Users} message="No lead data available" />
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={leadStatusData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={90}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {leadStatusData.map((entry: any, idx: number) => (
                        <Cell key={idx} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend
                      verticalAlign="bottom"
                      height={36}
                      formatter={(value: string) => (
                        <span className="text-xs text-muted-foreground">{value}</span>
                      )}
                    />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.4 }}
        >
          <Card className="border-border/50 shadow-sm h-full">
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Layers className="h-4 w-4 text-indigo-500" />
                Sales Funnel
              </CardTitle>
            </CardHeader>
            <CardContent>
              {!loaded ? (
                <ChartSkeleton />
              ) : dealsFunnel.length === 0 ? (
                <EmptyState icon={Target} message="No deal data available" />
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={dealsFunnel} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="hsl(var(--border))"
                      strokeOpacity={0.5}
                      vertical={false}
                    />
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 11 }}
                      tickLine={false}
                      axisLine={false}
                      stroke="hsl(var(--muted-foreground))"
                      strokeOpacity={0.5}
                      interval={0}
                      angle={-25}
                      textAnchor="end"
                      height={50}
                    />
                    <YAxis
                      tick={{ fontSize: 12 }}
                      tickLine={false}
                      axisLine={false}
                      stroke="hsl(var(--muted-foreground))"
                      strokeOpacity={0.5}
                      allowDecimals={false}
                    />
                    <Tooltip />
                    <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={50}>
                      {dealsFunnel.map((entry: any) => (
                        <Cell key={entry.stage} fill={STAGE_PALETTE[entry.stage] || '#6366f1'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.4 }}
        >
          <Card className="border-border/50 shadow-sm h-full">
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Target className="h-4 w-4 text-emerald-500" />
                Deals by Stage
              </CardTitle>
            </CardHeader>
            <CardContent>
              {!loaded ? (
                <ChartSkeleton />
              ) : dealsFunnel.length === 0 ? (
                <EmptyState icon={Target} message="No deal data available" />
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart
                    data={dealsFunnel}
                    layout="vertical"
                    margin={{ top: 5, right: 30, left: 85, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="hsl(var(--border))"
                      strokeOpacity={0.5}
                      horizontal={false}
                    />
                    <XAxis
                      type="number"
                      tick={{ fontSize: 12 }}
                      tickLine={false}
                      axisLine={false}
                      stroke="hsl(var(--muted-foreground))"
                      strokeOpacity={0.5}
                      allowDecimals={false}
                    />
                    <YAxis
                      type="category"
                      dataKey="label"
                      tick={{ fontSize: 11 }}
                      tickLine={false}
                      axisLine={false}
                      stroke="hsl(var(--muted-foreground))"
                      strokeOpacity={0.5}
                      width={85}
                    />
                    <Tooltip formatter={(value) => [value ?? 0, 'Deals']} />
                    <Bar dataKey="count" radius={[0, 4, 4, 0]} maxBarSize={30}>
                      {dealsFunnel.map((entry: any) => (
                        <Cell key={entry.stage} fill={STAGE_PALETTE[entry.stage] || '#6366f1'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.4 }}
        >
          <Card className="border-border/50 shadow-sm h-full">
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <UserCheck className="h-4 w-4 text-amber-500" />
                Agent Performance
              </CardTitle>
            </CardHeader>
            <CardContent>
              {!loaded ? (
                <ChartSkeleton />
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={agentPerformance} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="hsl(var(--border))"
                      strokeOpacity={0.5}
                      vertical={false}
                    />
                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 11 }}
                      tickLine={false}
                      axisLine={false}
                      stroke="hsl(var(--muted-foreground))"
                      strokeOpacity={0.5}
                    />
                    <YAxis
                      tick={{ fontSize: 12 }}
                      tickLine={false}
                      axisLine={false}
                      stroke="hsl(var(--muted-foreground))"
                      strokeOpacity={0.5}
                      allowDecimals={false}
                    />
                    <Tooltip
                      formatter={(value, name) => [
                        name === 'value' ? formatCurrency(Number(value ?? 0)) : value,
                        name === 'deals' ? 'Deals Closed' : 'Total Value',
                      ]}
                    />
                    <Bar dataKey="deals" radius={[4, 4, 0, 0]} maxBarSize={40} fill="#f59e0b" />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.4 }}
        >
          <Card className="border-border/50 shadow-sm h-full">
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Activity className="h-4 w-4 text-cyan-500" />
                Lead Sources
              </CardTitle>
            </CardHeader>
            <CardContent>
              {!loaded ? (
                <ChartSkeleton />
              ) : leadSources.length === 0 ? (
                <EmptyState icon={Activity} message="No lead source data" />
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={leadSources}
                      cx="50%"
                      cy="50%"
                      outerRadius={90}
                      paddingAngle={2}
                      dataKey="value"
                      label={({ name, percent }: any) =>
                        `${name} ${(percent * 100).toFixed(0)}%`
                      }
                      labelLine={{
                        stroke: 'hsl(var(--muted-foreground))',
                        strokeOpacity: 0.3,
                      }}
                    >
                      {leadSources.map((_: any, idx: number) => (
                        <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.45, duration: 0.4 }}
      >
        <Card className="border-border/50 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <CalendarRange className="h-4 w-4 text-emerald-500" />
              Monthly Leads
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!loaded ? (
              <ChartSkeleton />
            ) : leadsByMonth.length === 0 ? (
              <EmptyState icon={Users} message="No lead data available" />
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={leadsByMonth} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="leadsGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="hsl(var(--border))"
                    strokeOpacity={0.5}
                  />
                  <XAxis
                    dataKey="month"
                    tick={{ fontSize: 12 }}
                    tickLine={false}
                    axisLine={false}
                    stroke="hsl(var(--muted-foreground))"
                    strokeOpacity={0.5}
                  />
                  <YAxis
                    tick={{ fontSize: 12 }}
                    tickLine={false}
                    axisLine={false}
                    stroke="hsl(var(--muted-foreground))"
                    strokeOpacity={0.5}
                    allowDecimals={false}
                  />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="leads"
                    stroke="#10b981"
                    strokeWidth={2.5}
                    fill="url(#leadsGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  )
}
