import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { api } from '@/services/api'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Separator } from '@/components/ui/separator'
import { DataTable } from '@/components/shared/DataTable'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { TableSkeleton } from '@/components/shared/PageSkeleton'
import {
  CalendarCheck, Clock, MapPin, User, Building2, Plus,
  Search, MoreHorizontal, Eye, CalendarDays, List,
  CalendarX2, ArrowRight,
} from 'lucide-react'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { cn } from '@/lib/utils'

const visitStatuses = ['SCHEDULED', 'COMPLETED', 'CANCELLED', 'RESCHEDULED'] as const
const defaultForm = { customerId: '', propertyId: '', dateTime: '', notes: '', agentId: '' }

const pageTransition = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.3, ease: "easeOut" as const },
}

const statusDotColor: Record<string, string> = {
  SCHEDULED: 'bg-blue-500',
  COMPLETED: 'bg-emerald-500',
  CANCELLED: 'bg-gray-400',
  RESCHEDULED: 'bg-orange-500',
}

const statusCardBg: Record<string, string> = {
  SCHEDULED: 'bg-blue-500/10 border-blue-500/20',
  COMPLETED: 'bg-emerald-500/10 border-emerald-500/20',
  CANCELLED: 'bg-gray-500/10 border-gray-500/20',
  RESCHEDULED: 'bg-orange-500/10 border-orange-500/20',
}

export function SiteVisits() {
  const queryClient = useQueryClient()
  const [view, setView] = useState<'list' | 'calendar'>('list')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [quickFilter, setQuickFilter] = useState<'all' | 'upcoming' | 'past'>('all')
  const [createOpen, setCreateOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [selectedVisit, setSelectedVisit] = useState<any>(null)
  const [form, setForm] = useState(defaultForm)
  const [formStatus, setFormStatus] = useState('SCHEDULED')
  const [formFeedback, setFormFeedback] = useState('')

  const params = new URLSearchParams()
  if (statusFilter) params.set('status', statusFilter)

  const { data, isLoading } = useQuery({
    queryKey: ['site-visits', params.toString()],
    queryFn: () => api.siteVisits.list(params.toString()),
  })

  const { data: customersData } = useQuery({ queryKey: ['customers-all'], queryFn: () => api.customers.list('limit=200') })
  const { data: propertiesData } = useQuery({ queryKey: ['properties-all'], queryFn: () => api.properties.list('limit=200') })
  const { data: usersData } = useQuery({ queryKey: ['users'], queryFn: () => api.users.list() })

  const customers = customersData?.customers || []
  const properties = propertiesData?.properties || []
  const agents = usersData?.users || []

  const createMutation = useMutation({
    mutationFn: (body: any) => api.siteVisits.create(body),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['site-visits'] }); setCreateOpen(false); setForm(defaultForm) },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, body }: { id: string; body: any }) => api.siteVisits.update(id, body),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['site-visits'] }); setEditOpen(false); setSelectedVisit(null) },
  })

  const visits = (data?.visits || []).filter((v: any) => {
    if (quickFilter === 'all') return true
    if (quickFilter === 'upcoming') return new Date(v.dateTime) >= new Date()
    return new Date(v.dateTime) < new Date()
  })

  const openEdit = (visit: any) => {
    setSelectedVisit(visit)
    setForm({ customerId: visit.customerId, propertyId: visit.propertyId, dateTime: visit.dateTime ? new Date(visit.dateTime).toISOString().slice(0, 16) : '', notes: visit.notes || '', agentId: visit.agentId || '' })
    setFormStatus(visit.status)
    setFormFeedback(visit.feedback || '')
    setEditOpen(true)
  }

  const getMonthVisits = () => {
    const now = new Date()
    const month = now.getMonth()
    const year = now.getFullYear()
    return visits.filter((v: any) => {
      const d = new Date(v.dateTime)
      return d.getMonth() === month && d.getFullYear() === year
    })
  }

  const columns = [
    {
      key: 'customer',
      header: 'Customer',
      render: (v: any) => (
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center ring-1 ring-primary/20 shrink-0">
            <User className="h-4 w-4 text-primary" />
          </div>
          <div className="min-w-0">
            <p className="font-medium text-sm leading-tight truncate">{v.customer?.name}</p>
            <p className="text-xs text-muted-foreground mt-0.5 truncate">{v.customer?.phone}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'property',
      header: 'Property',
      render: (v: any) => (
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-lg bg-muted flex items-center justify-center shrink-0">
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </div>
          <span className="text-sm font-medium">{v.property?.name}</span>
        </div>
      ),
    },
    {
      key: 'dateTime',
      header: 'Date & Time',
      render: (v: any) => (
        <div className="flex items-center gap-2.5 text-sm">
          <div className="h-8 w-8 rounded-md bg-muted flex items-center justify-center shrink-0">
            <CalendarCheck className="h-4 w-4 text-muted-foreground" />
          </div>
          <div>
            <p className="text-sm font-medium tabular-nums">{new Date(v.dateTime).toLocaleDateString()}</p>
            <p className="text-xs text-muted-foreground tabular-nums">{new Date(v.dateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
          </div>
        </div>
      ),
    },
    { key: 'status', header: 'Status', render: (v: any) => <StatusBadge status={v.status} /> },
    { key: 'agent', header: 'Agent', render: (v: any) => <span className="text-sm text-muted-foreground">{v.agent?.name || 'Unassigned'}</span> },
    {
      key: 'actions',
      header: '',
      className: 'w-[60px]',
      render: (v: any) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
            <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-muted">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-36">
            <DropdownMenuItem onClick={() => openEdit(v)} className="gap-2">
              <Eye className="h-4 w-4" /> View / Edit
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ]

  const monthVisits = getMonthVisits()

  const calendarDays = Array.from({ length: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate() }, (_, i) => i + 1)

  const getVisitsForDay = (day: number) => {
    return monthVisits.filter((v: any) => new Date(v.dateTime).getDate() === day)
  }

  return (
    <motion.div {...pageTransition} className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Site Visits</h1>
          <p className="text-sm text-muted-foreground mt-1">Schedule and manage property visits</p>
        </div>
        <Button className="gap-2 shadow-sm" onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" /> Schedule Visit
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex flex-wrap gap-3 items-center">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-muted">
            {(['all', 'upcoming', 'past'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setQuickFilter(f)}
                className={cn(
                  'px-3 py-1.5 text-xs font-medium rounded-md transition-all duration-200',
                  quickFilter === f
                    ? 'bg-background text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {f === 'all' ? 'All' : f === 'upcoming' ? 'Upcoming' : 'Past'}
              </button>
            ))}
          </div>
          <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v)}>
            <SelectTrigger className="w-[150px] h-9"><SelectValue placeholder="All Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value=" ">All Status</SelectItem>
              {visitStatuses.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <Tabs value={view} onValueChange={(v) => setView(v as 'list' | 'calendar')}>
          <TabsList className="h-9">
            <TabsTrigger value="list" className="gap-1.5 text-xs"><List className="h-3.5 w-3.5" /> List</TabsTrigger>
            <TabsTrigger value="calendar" className="gap-1.5 text-xs"><CalendarDays className="h-3.5 w-3.5" /> Calendar</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {view === 'list' ? (
        isLoading ? (
          <TableSkeleton rows={6} columns={5} />
        ) : (
          <DataTable
            columns={columns}
            data={visits}
            isLoading={false}
            emptyMessage=""
            onRowClick={(v) => openEdit(v)}
          />
        )
      ) : (
        <div />
      )}

      {view === 'list' && !isLoading && visits.length === 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center justify-center py-16 text-center"
        >
          <div className="h-16 w-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
            <CalendarX2 className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold text-foreground mb-1">No visits scheduled</h3>
          <p className="text-sm text-muted-foreground mb-6 max-w-sm">
            {quickFilter === 'upcoming'
              ? 'No upcoming visits. Schedule a new property visit to get started.'
              : quickFilter === 'past'
                ? 'No past visits found.'
                : 'Get started by scheduling your first property visit.'}
          </p>
          <Button className="gap-2" onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" /> Schedule Visit
          </Button>
        </motion.div>
      )}

      {view === 'calendar' && (
        <motion.div
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: "easeOut" as const }}
        >
          <Card className="border shadow-sm overflow-hidden">
            <CardHeader className="border-b bg-muted/30 pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-semibold">
                  {new Date().toLocaleString('default', { month: 'long', year: 'numeric' })}
                </CardTitle>
                <Badge variant="secondary" className="text-xs font-normal gap-1">
                  <CalendarCheck className="h-3 w-3" />
                  {monthVisits.length} visit{monthVisits.length !== 1 ? 's' : ''}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="p-3">
              <div className="grid grid-cols-7 gap-px bg-border/50 rounded-lg overflow-hidden">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                  <div key={d} className="bg-muted/30 px-2 py-2 text-center text-xs font-semibold text-muted-foreground/70 uppercase tracking-wider">
                    {d}
                  </div>
                ))}
                {Array.from({ length: new Date(new Date().getFullYear(), new Date().getMonth(), 1).getDay() }).map((_, i) => (
                  <div key={`empty-${i}`} className="bg-card min-h-[90px]" />
                ))}
                {calendarDays.map((day) => {
                  const dayVisits = getVisitsForDay(day)
                  const isToday = day === new Date().getDate()
                  return (
                    <div
                      key={day}
                      className={cn(
                        'min-h-[90px] p-1.5 bg-card transition-colors duration-150',
                        isToday ? 'ring-2 ring-inset ring-primary/40 bg-primary/[0.03]' : 'hover:bg-muted/20'
                      )}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span
                          className={cn(
                            'inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium',
                            isToday ? 'bg-primary text-primary-foreground shadow-sm' : 'text-foreground'
                          )}
                        >
                          {day}
                        </span>
                        {dayVisits.length > 2 && (
                          <span className="text-[10px] font-medium text-muted-foreground bg-muted/50 px-1.5 py-0.5 rounded-full">
                            +{dayVisits.length - 2}
                          </span>
                        )}
                      </div>
                      <div className="space-y-1">
                        {dayVisits.slice(0, 2).map((v: any) => (
                          <div
                            key={v.id}
                            onClick={() => openEdit(v)}
                            className={cn(
                              'group cursor-pointer rounded-md border px-2 py-1.5 transition-all duration-150 hover:shadow-sm',
                              statusCardBg[v.status] || 'bg-muted/50 border-muted-foreground/10'
                            )}
                          >
                            <div className="flex items-center gap-1.5">
                              <span className={cn('h-1.5 w-1.5 rounded-full shrink-0', statusDotColor[v.status] || 'bg-muted-foreground')} />
                              <p className="text-[11px] font-semibold truncate leading-tight">
                                {v.customer?.name}
                              </p>
                            </div>
                            <p className="text-[10px] text-muted-foreground mt-0.5 tabular-nums ml-3">
                              {new Date(v.dateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </p>
                          </div>
                        ))}
                        {dayVisits.length === 0 && (
                          <div className="h-[42px]" />
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CalendarCheck className="h-5 w-5 text-primary" /> Schedule Visit
            </DialogTitle>
            <DialogDescription>Schedule a property visit for a customer</DialogDescription>
          </DialogHeader>
          <Separator />
          <div className="grid gap-5 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-xs font-medium">Customer *</Label>
                <Select value={form.customerId} onValueChange={(v) => setForm({ ...form, customerId: v })}>
                  <SelectTrigger className="h-9"><SelectValue placeholder="Select customer" /></SelectTrigger>
                  <SelectContent>{customers.map((c: any) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-medium">Property *</Label>
                <Select value={form.propertyId} onValueChange={(v) => setForm({ ...form, propertyId: v })}>
                  <SelectTrigger className="h-9"><SelectValue placeholder="Select property" /></SelectTrigger>
                  <SelectContent>{properties.map((p: any) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium">Date & Time *</Label>
              <Input type="datetime-local" value={form.dateTime} onChange={(e) => setForm({ ...form, dateTime: e.target.value })} className="h-9" />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium">Assign Agent</Label>
              <Select value={form.agentId} onValueChange={(v) => setForm({ ...form, agentId: v })}>
                <SelectTrigger className="h-9"><SelectValue placeholder="Select agent" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value=" ">Unassigned</SelectItem>
                  {agents.map((a: any) => <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium">Notes</Label>
              <Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Add any notes about this visit..." className="min-h-[80px] resize-none" />
            </div>
          </div>
          <Separator />
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button onClick={() => createMutation.mutate(form)} disabled={!form.customerId || !form.propertyId || !form.dateTime || createMutation.isPending} className="gap-1.5">
              {createMutation.isPending ? (
                <><div className="h-4 w-4 animate-spin rounded-full border-2 border-background border-t-transparent" /> Scheduling...</>
              ) : (
                'Schedule'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Eye className="h-5 w-5 text-primary" /> Update Visit
            </DialogTitle>
            <DialogDescription>Update visit status and details</DialogDescription>
          </DialogHeader>
          <Separator />
          <div className="grid gap-5 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <span className="text-xs font-medium text-muted-foreground">Customer</span>
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <p className="text-sm font-medium">{selectedVisit?.customer?.name}</p>
                </div>
              </div>
              <div className="space-y-1.5">
                <span className="text-xs font-medium text-muted-foreground">Property</span>
                <div className="flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-muted-foreground" />
                  <p className="text-sm font-medium">{selectedVisit?.property?.name}</p>
                </div>
              </div>
            </div>
            <Separator />
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-xs font-medium">Status</Label>
                <Select value={formStatus} onValueChange={setFormStatus}>
                  <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                  <SelectContent>{visitStatuses.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-medium">Date & Time</Label>
                <Input type="datetime-local" value={form.dateTime} onChange={(e) => setForm({ ...form, dateTime: e.target.value })} className="h-9" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-xs font-medium">Assign Agent</Label>
                <Select value={form.agentId} onValueChange={(v) => setForm({ ...form, agentId: v })}>
                  <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value=" ">Unassigned</SelectItem>
                    {agents.map((a: any) => <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-medium">Notes</Label>
                <Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="min-h-[80px] resize-none" />
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium">Feedback</Label>
              <Textarea value={formFeedback} onChange={(e) => setFormFeedback(e.target.value)} placeholder="Visit feedback..." className="min-h-[80px] resize-none" />
            </div>
          </div>
          <Separator />
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button onClick={() => selectedVisit && updateMutation.mutate({ id: selectedVisit.id, body: { ...form, status: formStatus, feedback: formFeedback } })} disabled={updateMutation.isPending} className="gap-1.5">
              {updateMutation.isPending ? (
                <><div className="h-4 w-4 animate-spin rounded-full border-2 border-background border-t-transparent" /> Updating...</>
              ) : (
                'Update'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  )
}
