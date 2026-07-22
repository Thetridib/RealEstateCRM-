import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { api } from '@/services/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { DataTable } from '@/components/shared/DataTable'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { TableSkeleton } from '@/components/shared/PageSkeleton'
import {
  Plus, Search, LayoutList, Columns3, User, Mail, Phone, DollarSign,
  MapPin, TrendingUp, MoreHorizontal, Edit, Trash2, Eye, X, Users,
} from 'lucide-react'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

const leadStatuses = ['NEW', 'CONTACTED', 'QUALIFIED', 'SITE_VISIT_SCHEDULED', 'NEGOTIATION', 'CONVERTED', 'LOST'] as const
const propertyTypes = ['APARTMENT', 'VILLA', 'HOUSE', 'COMMERCIAL', 'LAND', 'PENTHOUSE', 'STUDIO'] as const

const defaultForm = { name: '', email: '', phone: '', budget: 0, preferredLocation: '', propertyType: '', source: '', notes: '', status: 'NEW' as string, ownerId: '' }

export function Leads() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [view, setView] = useState<'table' | 'kanban'>('table')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(1)
  const [createOpen, setCreateOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [selectedLead, setSelectedLead] = useState<any>(null)
  const [form, setForm] = useState(defaultForm)

  const params = new URLSearchParams()
  if (search) params.set('search', search)
  if (statusFilter) params.set('status', statusFilter)
  params.set('page', String(page))
  params.set('limit', '10')

  const { data, isLoading } = useQuery({
    queryKey: ['leads', params.toString()],
    queryFn: () => api.leads.list(params.toString()),
  })

  const { data: usersData } = useQuery({
    queryKey: ['users'],
    queryFn: () => api.users.list(),
  })

  const users = usersData?.users || []

  const createMutation = useMutation({
    mutationFn: (body: any) => api.leads.create(body),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['leads'] }); setCreateOpen(false); setForm(defaultForm) },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, body }: { id: string; body: any }) => api.leads.update(id, body),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['leads'] }); setEditOpen(false); setSelectedLead(null) },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.leads.delete(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['leads'] }); setDeleteOpen(false); setSelectedLead(null) },
  })

  const leads = data?.leads || []

  const openEdit = (lead: any) => {
    setSelectedLead(lead)
    setForm({
      name: lead.name || '',
      email: lead.email || '',
      phone: lead.phone || '',
      budget: lead.budget || 0,
      preferredLocation: lead.preferredLocation || '',
      propertyType: lead.propertyType || '',
      source: lead.source || '',
      notes: lead.notes || '',
      status: lead.status || 'NEW',
      ownerId: lead.ownerId || '',
    })
    setEditOpen(true)
  }

  const columns = [
    {
      key: 'name',
      header: 'Name',
      render: (lead: any) => (
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-semibold text-primary shrink-0">
            {lead.name ? lead.name.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase() : <User className="h-4 w-4" />}
          </div>
          <div className="min-w-0">
            <p className="font-medium truncate">{lead.name}</p>
            <p className="text-xs text-muted-foreground truncate">{lead.email}</p>
          </div>
        </div>
      ),
    },
    { key: 'phone', header: 'Phone', render: (lead: any) => <span className="text-sm text-muted-foreground">{lead.phone || '-'}</span> },
    {
      key: 'status',
      header: 'Status',
      render: (lead: any) => <StatusBadge status={lead.status} />,
    },
    {
      key: 'budget',
      header: 'Budget',
      render: (lead: any) => lead.budget ? <span className="font-medium">${lead.budget.toLocaleString()}</span> : <span className="text-muted-foreground">-</span>,
    },
    {
      key: 'leadScore',
      header: 'Score',
      render: (lead: any) => lead.leadScore != null ? (
        <div className="flex items-center gap-1">
          <TrendingUp className="h-3.5 w-3.5 text-muted-foreground" />
          <span>{lead.leadScore}</span>
        </div>
      ) : <span className="text-muted-foreground">-</span>,
    },
    {
      key: 'assignedTo',
      header: 'Agent',
      render: (lead: any) => <span className="text-sm text-muted-foreground">{lead.assignedTo?.name || 'Unassigned'}</span>,
    },
    {
      key: 'actions',
      header: '',
      className: 'w-[60px]',
      render: (lead: any) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
            <Button variant="ghost" size="icon" className="h-8 w-8"><MoreHorizontal className="h-4 w-4" /></Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => navigate(`/leads/${lead.id}`)}><Eye className="mr-2 h-4 w-4" /> View</DropdownMenuItem>
            <DropdownMenuItem onClick={() => openEdit(lead)}><Edit className="mr-2 h-4 w-4" /> Edit</DropdownMenuItem>
            <DropdownMenuItem className="text-destructive" onClick={() => { setSelectedLead(lead); setDeleteOpen(true) }}>
              <Trash2 className="mr-2 h-4 w-4" /> Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ]

  const kanbanStages = leadStatuses

  const getKanbanLeads = (stage: string) => leads.filter((l: any) => l.status === stage)

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" as const }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Leads</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage and track all leads</p>
        </div>
        <Button className="gap-2" onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" /> Add Lead
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex gap-3 items-center flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Search leads..." className="pl-9 pr-9" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1) }} />
            {search && (
              <button onClick={() => { setSearch(''); setPage(1) }} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setPage(1) }}>
            <SelectTrigger className="w-[150px]"><SelectValue placeholder="All Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value=" ">All Status</SelectItem>
              {leadStatuses.map((s) => <SelectItem key={s} value={s}>{s.replace(/_/g, ' ')}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <Tabs value={view} onValueChange={(v) => setView(v as 'table' | 'kanban')}>
          <TabsList>
            <TabsTrigger value="table"><LayoutList className="h-4 w-4 mr-1.5" /> Table</TabsTrigger>
            <TabsTrigger value="kanban"><Columns3 className="h-4 w-4 mr-1.5" /> Kanban</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {view === 'table' ? (
        isLoading ? (
          <TableSkeleton columns={columns.length} rows={5} />
        ) : leads.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mb-5">
              <Users className="h-8 w-8 text-primary" />
            </div>
            <h3 className="text-lg font-semibold mb-1.5">No leads found</h3>
            <p className="text-sm text-muted-foreground mb-6 max-w-xs">
              Get started by adding your first lead to the pipeline.
            </p>
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4 mr-2" /> Add Lead
            </Button>
          </div>
        ) : (
          <DataTable
            columns={columns}
            data={leads}
            isLoading={false}
            page={page}
            total={data?.total || 0}
            limit={10}
            onPageChange={setPage}
            onRowClick={(lead) => navigate(`/leads/${lead.id}`)}
          />
        )
      ) : (
        <div className="flex gap-5 overflow-x-auto pb-4">
          {kanbanStages.map((stage, colIndex) => {
            const stageLeads = getKanbanLeads(stage)
            return (
              <motion.div
                key={stage}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: colIndex * 0.05, duration: 0.3, ease: "easeOut" as const }}
                className="min-w-[270px] flex-1"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <StatusBadge status={stage} />
                    <span className="text-xs font-medium text-muted-foreground bg-muted px-2 py-0.5 rounded-full tabular-nums">{stageLeads.length}</span>
                  </div>
                </div>
                <div className="space-y-3 min-h-[200px]">
                  {stageLeads.length === 0 && (
                    <div className="text-center py-10 text-xs text-muted-foreground border border-dashed rounded-lg bg-muted/20">No leads</div>
                  )}
                  <AnimatePresence mode="popLayout">
                    {stageLeads.map((lead: any) => (
                      <motion.div
                        key={lead.id}
                        layout
                        initial={{ opacity: 0, y: 10, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.15 } }}
                        transition={{ duration: 0.25, ease: "easeOut" as const }}
                      >
                        <Card className="cursor-pointer border shadow-sm hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5" onClick={() => navigate(`/leads/${lead.id}`)}>
                          <CardContent className="p-4 space-y-3">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2 min-w-0">
                                <div className="h-7 w-7 rounded-full bg-primary/10 flex items-center justify-center text-[10px] font-semibold text-primary shrink-0">
                                  {lead.name ? lead.name.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase() : <User className="h-3 w-3" />}
                                </div>
                                <p className="font-medium text-sm truncate">{lead.name}</p>
                              </div>
                              {lead.leadScore != null && (
                                <div className="flex items-center gap-1 text-xs text-muted-foreground shrink-0">
                                  <TrendingUp className="h-3 w-3" />
                                  <span>{lead.leadScore}</span>
                                </div>
                              )}
                            </div>
                            <div className="space-y-1">
                              {lead.email && <div className="flex items-center gap-1.5 text-xs text-muted-foreground"><Mail className="h-3 w-3 shrink-0" /><span className="truncate">{lead.email}</span></div>}
                              {lead.phone && <div className="flex items-center gap-1.5 text-xs text-muted-foreground"><Phone className="h-3 w-3 shrink-0" />{lead.phone}</div>}
                            </div>
                            {lead.budget ? (
                              <div className="flex items-center gap-1.5 text-xs font-medium">
                                <DollarSign className="h-3 w-3 text-muted-foreground" />
                                ${lead.budget.toLocaleString()}
                              </div>
                            ) : null}
                            <div className="flex items-center justify-between text-xs text-muted-foreground pt-1 border-t border-border/50">
                              <span className="truncate">{lead.assignedTo?.name || 'Unassigned'}</span>
                              <span className="shrink-0">{new Date(lead.createdAt).toLocaleDateString()}</span>
                            </div>
                          </CardContent>
                        </Card>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </motion.div>
            )
          })}
        </div>
      )}

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Create Lead</DialogTitle>
            <DialogDescription>Add a new lead to the pipeline</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name *</Label>
                <Input id="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Lead name" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Email address" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input id="phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="Phone number" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="budget">Budget</Label>
                <Input id="budget" type="number" value={form.budget || ''} onChange={(e) => setForm({ ...form, budget: Number(e.target.value) })} placeholder="Budget amount" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="location">Preferred Location</Label>
                <Input id="location" value={form.preferredLocation} onChange={(e) => setForm({ ...form, preferredLocation: e.target.value })} placeholder="Location" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="propertyType">Property Type</Label>
                <Select value={form.propertyType} onValueChange={(v) => setForm({ ...form, propertyType: v })}>
                  <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                  <SelectContent>
                    {propertyTypes.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="source">Source</Label>
                <Input id="source" value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })} placeholder="Lead source" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {leadStatuses.map((s) => <SelectItem key={s} value={s}>{s.replace(/_/g, ' ')}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="assignee">Assign Agent</Label>
              <Select value={form.ownerId} onValueChange={(v) => setForm({ ...form, ownerId: v })}>
                <SelectTrigger><SelectValue placeholder="Select agent" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value=" ">Unassigned</SelectItem>
                  {users.map((u: any) => <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea id="notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Additional notes" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button onClick={() => createMutation.mutate(form)} disabled={!form.name || createMutation.isPending}>
              {createMutation.isPending ? 'Creating...' : 'Create'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Lead</DialogTitle>
            <DialogDescription>Update lead information</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-name">Name *</Label>
                <Input id="edit-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-email">Email</Label>
                <Input id="edit-email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-phone">Phone</Label>
                <Input id="edit-phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-budget">Budget</Label>
                <Input id="edit-budget" type="number" value={form.budget || ''} onChange={(e) => setForm({ ...form, budget: Number(e.target.value) })} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-status">Status</Label>
                <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {leadStatuses.map((s) => <SelectItem key={s} value={s}>{s.replace(/_/g, ' ')}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-assignee">Assign Agent</Label>
                <Select value={form.ownerId} onValueChange={(v) => setForm({ ...form, ownerId: v })}>
                  <SelectTrigger><SelectValue placeholder="Select agent" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value=" ">Unassigned</SelectItem>
                    {users.map((u: any) => <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Location</Label>
                <Input value={form.preferredLocation} onChange={(e) => setForm({ ...form, preferredLocation: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Property Type</Label>
                <Select value={form.propertyType} onValueChange={(v) => setForm({ ...form, propertyType: v })}>
                  <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                  <SelectContent>
                    {propertyTypes.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Notes</Label>
              <Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button onClick={() => selectedLead && updateMutation.mutate({ id: selectedLead.id, body: form })} disabled={!form.name || updateMutation.isPending}>
              {updateMutation.isPending ? 'Saving...' : 'Save'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete Lead"
        description={`Are you sure you want to delete ${selectedLead?.name}? This action cannot be undone.`}
        onConfirm={() => selectedLead && deleteMutation.mutate(selectedLead.id)}
        loading={deleteMutation.isPending}
      />
    </motion.div>
  )
}
