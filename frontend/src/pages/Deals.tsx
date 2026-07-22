import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { api } from '@/services/api'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { ScrollArea } from '@/components/ui/scroll-area'
import { cn } from '@/lib/utils'
import {
  Plus, Handshake, DollarSign, Calendar, User, Building2,
  MoreHorizontal, Edit, Trash2, Eye, ChevronDown, ChevronUp,
  Percent, BarChart3, Briefcase,
} from 'lucide-react'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu'

const dealStages = ['INQUIRY', 'QUALIFICATION', 'PROPERTY_VISIT', 'OFFER', 'NEGOTIATION', 'BOOKING', 'CLOSED_WON', 'CLOSED_LOST'] as const
const stageLabels: Record<string, string> = {
  INQUIRY: 'Inquiry', QUALIFICATION: 'Qualification', PROPERTY_VISIT: 'Property Visit',
  OFFER: 'Offer', NEGOTIATION: 'Negotiation', BOOKING: 'Booking',
  CLOSED_WON: 'Closed Won', CLOSED_LOST: 'Closed Lost',
}
const pipelineStages = dealStages.slice(0, 6)

const defaultForm = { customerId: '', propertyId: '', value: 0, stage: 'INQUIRY', probability: 0, expectedCloseDate: '', notes: '', ownerId: '' }

const pageTransition = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.35, ease: "easeOut" as const } },
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.05 } },
}

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3, ease: "easeOut" as const } },
}

const stageColors: Record<string, string> = {
  INQUIRY: 'border-l-slate-400',
  QUALIFICATION: 'border-l-violet-400',
  PROPERTY_VISIT: 'border-l-indigo-400',
  OFFER: 'border-l-amber-400',
  NEGOTIATION: 'border-l-orange-400',
  BOOKING: 'border-l-teal-400',
}

const stageBadgeColors: Record<string, string> = {
  INQUIRY: 'bg-slate-100 text-slate-700 dark:bg-slate-500/15 dark:text-slate-300 border-slate-200 dark:border-slate-600',
  QUALIFICATION: 'bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300 border-violet-200 dark:border-violet-600',
  PROPERTY_VISIT: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300 border-indigo-200 dark:border-indigo-600',
  OFFER: 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300 border-amber-200 dark:border-amber-600',
  NEGOTIATION: 'bg-orange-100 text-orange-700 dark:bg-orange-500/15 dark:text-orange-300 border-orange-200 dark:border-orange-600',
  BOOKING: 'bg-teal-100 text-teal-700 dark:bg-teal-500/15 dark:text-teal-300 border-teal-200 dark:border-teal-600',
}

const StageSkeleton = () => (
  <div className="space-y-3">
    <div className="flex items-center justify-between px-1">
      <div className="space-y-1.5">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-6 w-10" />
      </div>
    </div>
    {Array.from({ length: 2 }).map((_, i) => (
      <Card key={i} className="overflow-hidden">
        <CardContent className="p-3 space-y-2">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-3 w-1/2" />
          <Skeleton className="h-2 w-full" />
        </CardContent>
      </Card>
    ))}
  </div>
)

export function Deals() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [createOpen, setCreateOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [selectedDeal, setSelectedDeal] = useState<any>(null)
  const [form, setForm] = useState(defaultForm)
  const [expandedStages, setExpandedStages] = useState<Record<string, boolean>>({})

  const { data, isLoading } = useQuery({
    queryKey: ['deals'],
    queryFn: () => api.deals.list(),
  })

  const { data: customersData } = useQuery({ queryKey: ['customers-all'], queryFn: () => api.customers.list('limit=100') })
  const { data: propertiesData } = useQuery({ queryKey: ['properties-all'], queryFn: () => api.properties.list('limit=100') })
  const { data: usersData } = useQuery({ queryKey: ['users'], queryFn: () => api.users.list() })

  const customers = customersData?.customers || []
  const properties = propertiesData?.properties || []
  const users = usersData?.users || []

  const createMutation = useMutation({
    mutationFn: (body: any) => api.deals.create(body),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['deals'] }); setCreateOpen(false); setForm(defaultForm) },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, body }: { id: string; body: any }) => api.deals.update(id, body),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['deals'] }); setEditOpen(false); setSelectedDeal(null) },
  })

  const stageUpdateMutation = useMutation({
    mutationFn: ({ id, stage }: { id: string; stage: string }) => api.deals.update(id, { stage }),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['deals'] }) },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.deals.delete(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['deals'] }); setDeleteOpen(false); setSelectedDeal(null) },
  })

  const deals = data?.deals || []

  const totalPipeline = deals.reduce((sum: number, d: any) => sum + (d.value || 0), 0)
  const wonDeals = deals.filter((d: any) => d.stage === 'CLOSED_WON')
  const wonRevenue = wonDeals.reduce((sum: number, d: any) => sum + (d.value || 0), 0)
  const activeDeals = deals.filter((d: any) => !['CLOSED_WON', 'CLOSED_LOST'].includes(d.stage)).length
  const winRate = deals.length > 0 ? Math.round((wonDeals.length / deals.length) * 100) : 0

  const openEdit = (deal: any) => {
    setSelectedDeal(deal)
    setForm({
      customerId: deal.customerId || '',
      propertyId: deal.propertyId || '',
      value: deal.value || 0,
      stage: deal.stage || 'INQUIRY',
      probability: deal.probability || 0,
      expectedCloseDate: deal.expectedCloseDate ? deal.expectedCloseDate.split('T')[0] : '',
      notes: deal.notes || '',
      ownerId: deal.ownerId || '',
    })
    setEditOpen(true)
  }

  const toggleStage = (stage: string) => {
    setExpandedStages((prev) => ({ ...prev, [stage]: !prev[stage] }))
  }

  const getStageDeals = (stage: string) => deals.filter((d: any) => d.stage === stage)

  const kpiCards = [
    {
      title: 'Pipeline Value',
      value: `$${totalPipeline.toLocaleString()}`,
      icon: Briefcase,
      color: 'text-blue-600 dark:text-blue-400',
      bg: 'bg-blue-100 dark:bg-blue-500/15',
    },
    {
      title: 'Active Deals',
      value: String(activeDeals),
      icon: BarChart3,
      color: 'text-violet-600 dark:text-violet-400',
      bg: 'bg-violet-100 dark:bg-violet-500/15',
    },
    {
      title: 'Won Revenue',
      value: `$${wonRevenue.toLocaleString()}`,
      icon: DollarSign,
      color: 'text-emerald-600 dark:text-emerald-400',
      bg: 'bg-emerald-100 dark:bg-emerald-500/15',
    },
    {
      title: 'Win Rate',
      value: `${winRate}%`,
      icon: Percent,
      color: 'text-amber-600 dark:text-amber-400',
      bg: 'bg-amber-100 dark:bg-amber-500/15',
    },
  ]

  return (
    <motion.div {...pageTransition} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Deals</h1>
          <p className="text-sm text-muted-foreground mt-1">Sales pipeline management</p>
        </div>
        <Button className="gap-2 shrink-0" onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" /> Add Deal
        </Button>
      </div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid gap-4 md:grid-cols-4"
      >
        {kpiCards.map((kpi) => {
          const Icon = kpi.icon
          return (
            <motion.div key={kpi.title} variants={itemVariants}>
              <Card className="border-none shadow-sm overflow-hidden">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1.5">
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{kpi.title}</p>
                      <p className="text-2xl font-bold tabular-nums">{kpi.value}</p>
                    </div>
                    <div className={cn('rounded-xl p-2.5', kpi.bg)}>
                      <Icon className={cn('h-5 w-5', kpi.color)} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )
        })}
      </motion.div>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <StageSkeleton key={i} />
          ))}
        </div>
      ) : deals.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center py-16 text-center"
        >
          <div className="rounded-full bg-muted p-4 mb-4">
            <Handshake className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold">No deals yet</h3>
          <p className="text-sm text-muted-foreground mt-1 mb-6 max-w-sm">
            Create your first deal to start tracking your sales pipeline.
          </p>
          <Button className="gap-2" onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" /> Add Deal
          </Button>
        </motion.div>
      ) : (
        <ScrollArea className="pb-2">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="flex gap-4 min-w-max pb-1"
          >
            {pipelineStages.map((stage) => {
              const stageDeals = getStageDeals(stage)
              const stageValue = stageDeals.reduce((sum: number, d: any) => sum + (d.value || 0), 0)
              const isExpanded = expandedStages[stage]
              const maxVisible = 3
              const hiddenCount = stageDeals.length - maxVisible
              const displayDeals = isExpanded ? stageDeals : stageDeals.slice(0, maxVisible)
              const stageColor = stageColors[stage] || 'border-l-gray-400'

              return (
                <motion.div key={stage} variants={itemVariants} className="w-64 shrink-0">
                  <div className="rounded-lg border bg-card shadow-sm overflow-hidden">
                    <div className={cn('border-l-2', stageColor)}>
                      <div className="px-3 pt-3 pb-2">
                        <div className="flex items-center justify-between mb-1">
                          <Badge variant="outline" className={cn('text-[10px] font-semibold px-1.5 py-0', stageBadgeColors[stage])}>
                            {stageLabels[stage]}
                          </Badge>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 -mr-1"
                            onClick={() => toggleStage(stage)}
                            disabled={stageDeals.length <= maxVisible}
                          >
                            {isExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                          </Button>
                        </div>
                        <div className="flex items-baseline gap-2">
                          <span className="text-2xl font-bold tabular-nums">{stageDeals.length}</span>
                          <span className="text-[10px] text-muted-foreground">deals</span>
                        </div>
                        {stageValue > 0 && (
                          <p className="text-[11px] text-muted-foreground mt-0.5 tabular-nums">
                            ${stageValue.toLocaleString()}
                          </p>
                        )}
                      </div>
                    </div>

                    <Separator />

                    <div className="p-2 space-y-2 min-h-[120px]">
                      {displayDeals.map((deal: any) => {
                        const initials = deal.customer?.name
                          ? deal.customer.name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)
                          : '??'

                        return (
                          <motion.div
                            key={deal.id}
                            layout
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.2 }}
                          >
                            <Card
                              className="cursor-pointer border shadow-sm transition-all duration-200 hover:shadow-md hover:-translate-y-0.5"
                              onClick={() => navigate(`/deals/${deal.id}`)}
                            >
                              <CardContent className="p-3 space-y-2.5">
                                <div className="flex items-start justify-between gap-2">
                                  <div className="flex items-center gap-2 min-w-0">
                                    <Avatar className="h-7 w-7 shrink-0">
                                      <AvatarFallback className="text-[10px] font-medium bg-muted">
                                        {initials}
                                      </AvatarFallback>
                                    </Avatar>
                                    <div className="min-w-0">
                                      <p className="text-xs font-semibold leading-tight truncate">
                                        {deal.customer?.name || 'Unknown'}
                                      </p>
                                      {deal.property && (
                                        <p className="text-[10px] text-muted-foreground truncate mt-0.5 flex items-center gap-1">
                                          <Building2 className="h-3 w-3 shrink-0" />
                                          {deal.property.name}
                                        </p>
                                      )}
                                    </div>
                                  </div>
                                  <DropdownMenu>
                                    <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                                      <Button variant="ghost" size="icon" className="h-6 w-6 shrink-0 -mt-0.5 -mr-1">
                                        <MoreHorizontal className="h-3.5 w-3.5" />
                                      </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end" className="w-44">
                                      <DropdownMenuItem onClick={() => navigate(`/deals/${deal.id}`)}>
                                        <Eye className="mr-2 h-4 w-4" /> View
                                      </DropdownMenuItem>
                                      <DropdownMenuItem onClick={() => openEdit(deal)}>
                                        <Edit className="mr-2 h-4 w-4" /> Edit
                                      </DropdownMenuItem>
                                      <DropdownMenuSeparator />
                                      <div className="px-2 py-1.5 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                                        Move to
                                      </div>
                                      {dealStages.filter(s => s !== deal.stage).map((s) => (
                                        <DropdownMenuItem key={s} onClick={() => stageUpdateMutation.mutate({ id: deal.id, stage: s })}>
                                          <StatusBadge status={s} className="text-[9px] mr-2" />
                                          <span className="text-xs">{stageLabels[s]}</span>
                                        </DropdownMenuItem>
                                      ))}
                                      <DropdownMenuSeparator />
                                      <DropdownMenuItem className="text-destructive" onClick={() => { setSelectedDeal(deal); setDeleteOpen(true) }}>
                                        <Trash2 className="mr-2 h-4 w-4" /> Delete
                                      </DropdownMenuItem>
                                    </DropdownMenuContent>
                                  </DropdownMenu>
                                </div>

                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-1.5">
                                    <DollarSign className="h-3.5 w-3.5 text-muted-foreground" />
                                    <span className="text-sm font-bold tabular-nums">
                                      ${deal.value?.toLocaleString() || 0}
                                    </span>
                                  </div>
                                  {deal.probability != null && (
                                    <Badge variant="outline" className="text-[10px] px-1.5 py-0 font-medium">
                                      {deal.probability}%
                                    </Badge>
                                  )}
                                </div>

                                {deal.probability != null && (
                                  <Progress value={deal.probability} className="h-1.5" />
                                )}

                                <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                                  {deal.expectedCloseDate && (
                                    <span className="flex items-center gap-1">
                                      <Calendar className="h-3 w-3" />
                                      {new Date(deal.expectedCloseDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                    </span>
                                  )}
                                  {deal.owner && (
                                    <span className="flex items-center gap-1 ml-auto">
                                      <User className="h-3 w-3" />
                                      {deal.owner.name}
                                    </span>
                                  )}
                                </div>
                              </CardContent>
                            </Card>
                          </motion.div>
                        )
                      })}

                      {stageDeals.length === 0 && (
                        <div className="flex flex-col items-center justify-center py-6 text-center">
                          <p className="text-[11px] text-muted-foreground">No deals</p>
                        </div>
                      )}
                    </div>

                    {hiddenCount > 0 && !isExpanded && (
                      <>
                        <Separator />
                        <Button
                          variant="ghost"
                          size="sm"
                          className="w-full h-8 rounded-t-none text-xs text-muted-foreground hover:text-foreground font-medium gap-1"
                          onClick={() => toggleStage(stage)}
                        >
                          <ChevronDown className="h-3.5 w-3.5" />
                          {hiddenCount} more deal{hiddenCount !== 1 ? 's' : ''}
                        </Button>
                      </>
                    )}
                  </div>
                </motion.div>
              )
            })}
          </motion.div>
        </ScrollArea>
      )}

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Create Deal</DialogTitle>
            <DialogDescription>Add a new deal to the pipeline</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label>Customer <span className="text-destructive">*</span></Label>
              <Select value={form.customerId} onValueChange={(v) => setForm({ ...form, customerId: v })}>
                <SelectTrigger><SelectValue placeholder="Select customer" /></SelectTrigger>
                <SelectContent>
                  {customers.map((c: any) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Property</Label>
              <Select value={form.propertyId} onValueChange={(v) => setForm({ ...form, propertyId: v })}>
                <SelectTrigger><SelectValue placeholder="Select property" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value=" ">No property</SelectItem>
                  {properties.map((p: any) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Deal Value</Label>
                <Input type="number" value={form.value || ''} onChange={(e) => setForm({ ...form, value: Number(e.target.value) })} placeholder="Amount" />
              </div>
              <div className="space-y-2">
                <Label>Probability (%)</Label>
                <Input type="number" min="0" max="100" value={form.probability || ''} onChange={(e) => setForm({ ...form, probability: Number(e.target.value) })} placeholder="0" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Stage</Label>
                <Select value={form.stage} onValueChange={(v) => setForm({ ...form, stage: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{dealStages.map((s) => <SelectItem key={s} value={s}>{stageLabels[s]}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Expected Close</Label>
                <Input type="date" value={form.expectedCloseDate} onChange={(e) => setForm({ ...form, expectedCloseDate: e.target.value })} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Assign Agent</Label>
              <Select value={form.ownerId} onValueChange={(v) => setForm({ ...form, ownerId: v })}>
                <SelectTrigger><SelectValue placeholder="Select agent" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value=" ">Unassigned</SelectItem>
                  {users.map((u: any) => <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Notes</Label>
              <Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Deal notes..." className="min-h-[80px]" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button onClick={() => createMutation.mutate(form)} disabled={!form.customerId || createMutation.isPending}>
              {createMutation.isPending ? 'Creating…' : 'Create Deal'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Deal</DialogTitle>
            <DialogDescription>Update deal information</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Deal Value</Label>
                <Input type="number" value={form.value || ''} onChange={(e) => setForm({ ...form, value: Number(e.target.value) })} />
              </div>
              <div className="space-y-2">
                <Label>Probability (%)</Label>
                <Input type="number" value={form.probability || ''} onChange={(e) => setForm({ ...form, probability: Number(e.target.value) })} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Stage</Label>
                <Select value={form.stage} onValueChange={(v) => setForm({ ...form, stage: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{dealStages.map((s) => <SelectItem key={s} value={s}>{stageLabels[s]}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Expected Close</Label>
                <Input type="date" value={form.expectedCloseDate} onChange={(e) => setForm({ ...form, expectedCloseDate: e.target.value })} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Assign Agent</Label>
              <Select value={form.ownerId} onValueChange={(v) => setForm({ ...form, ownerId: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value=" ">Unassigned</SelectItem>
                  {users.map((u: any) => <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Notes</Label>
              <Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="min-h-[80px]" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button onClick={() => selectedDeal && updateMutation.mutate({ id: selectedDeal.id, body: form })} disabled={updateMutation.isPending}>
              {updateMutation.isPending ? 'Saving…' : 'Save Changes'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete Deal"
        description="Are you sure you want to delete this deal? This action cannot be undone."
        onConfirm={() => selectedDeal && deleteMutation.mutate(selectedDeal.id)}
        loading={deleteMutation.isPending}
      />
    </motion.div>
  )
}
