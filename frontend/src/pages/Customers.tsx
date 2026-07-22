import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { api } from '@/services/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { DataTable } from '@/components/shared/DataTable'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { GridSkeleton, TableSkeleton } from '@/components/shared/PageSkeleton'
import {
  Plus, Search, Mail, Phone, DollarSign, Briefcase, Building2,
  MoreHorizontal, Edit, Trash2, Eye, LayoutList, Columns3, Users, X,
} from 'lucide-react'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { cn } from '@/lib/utils'

const customerTypes = ['BUYER', 'SELLER', 'BOTH'] as const

const customerTypeColors: Record<string, string> = {
  BUYER: 'bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-400',
  SELLER: 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400',
  BOTH: 'bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-400',
}

const defaultForm = { name: '', email: '', phone: '', customerType: 'BUYER', budget: 0, requirements: '', preferredLocation: '', timeline: '', notes: '' }

export function Customers() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [view, setView] = useState<'table' | 'grid'>('grid')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [createOpen, setCreateOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null)
  const [form, setForm] = useState(defaultForm)

  const params = new URLSearchParams()
  if (search) params.set('search', search)
  params.set('page', String(page))
  params.set('limit', '12')

  const { data, isLoading } = useQuery({
    queryKey: ['customers', params.toString()],
    queryFn: () => api.customers.list(params.toString()),
  })

  const createMutation = useMutation({
    mutationFn: (body: any) => api.customers.create(body),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['customers'] }); setCreateOpen(false); setForm(defaultForm) },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, body }: { id: string; body: any }) => api.customers.update(id, body),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['customers'] }); setEditOpen(false); setSelectedCustomer(null) },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.customers.delete(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['customers'] }); setDeleteOpen(false); setSelectedCustomer(null) },
  })

  const customers = data?.customers || []

  const openEdit = (customer: any) => {
    setSelectedCustomer(customer)
    setForm({
      name: customer.name || '',
      email: customer.email || '',
      phone: customer.phone || '',
      customerType: customer.customerType || 'BUYER',
      budget: customer.budget || 0,
      requirements: customer.requirements || '',
      preferredLocation: customer.preferredLocation || '',
      timeline: customer.timeline || '',
      notes: customer.notes || '',
    })
    setEditOpen(true)
  }

  const columns = [
    {
      key: 'name',
      header: 'Name',
      render: (c: any) => (
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-semibold text-primary shrink-0">
            {c.name ? c.name.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase() : <Users className="h-4 w-4" />}
          </div>
          <div className="min-w-0">
            <p className="font-medium truncate">{c.name}</p>
            <p className="text-xs text-muted-foreground truncate">{c.email}</p>
          </div>
        </div>
      ),
    },
    { key: 'phone', header: 'Phone', render: (c: any) => <span className="text-sm">{c.phone || '-'}</span> },
    {
      key: 'customerType',
      header: 'Type',
      render: (c: any) => {
        const colorClass = customerTypeColors[c.customerType] || ''
        return <Badge className={cn(colorClass, 'border-none font-medium text-xs')}>{c.customerType}</Badge>
      },
    },
    {
      key: 'budget',
      header: 'Budget',
      render: (c: any) => c.budget ? <span className="font-medium">${c.budget.toLocaleString()}</span> : '-',
    },
    {
      key: '_count',
      header: 'Deals',
      render: (c: any) => <span>{c._count?.deals || 0}</span>,
    },
    {
      key: 'createdAt',
      header: 'Date',
      render: (c: any) => <span className="text-sm text-muted-foreground">{new Date(c.createdAt).toLocaleDateString()}</span>,
    },
    {
      key: 'actions',
      header: '',
      className: 'w-[60px]',
      render: (c: any) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
            <Button variant="ghost" size="icon" className="h-8 w-8"><MoreHorizontal className="h-4 w-4" /></Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => navigate(`/customers/${c.id}`)}><Eye className="mr-2 h-4 w-4" /> View</DropdownMenuItem>
            <DropdownMenuItem onClick={() => openEdit(c)}><Edit className="mr-2 h-4 w-4" /> Edit</DropdownMenuItem>
            <DropdownMenuItem className="text-destructive" onClick={() => { setSelectedCustomer(c); setDeleteOpen(true) }}>
              <Trash2 className="mr-2 h-4 w-4" /> Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ]

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" as const }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Customers</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage buyers and sellers</p>
        </div>
        <Button className="gap-2" onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" /> Add Customer
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search customers..." className="pl-9 pr-9" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1) }} />
          {search && (
            <button onClick={() => { setSearch(''); setPage(1) }} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <Tabs value={view} onValueChange={(v) => setView(v as 'table' | 'grid')}>
          <TabsList>
            <TabsTrigger value="grid"><LayoutList className="h-4 w-4 mr-1.5" /> Grid</TabsTrigger>
            <TabsTrigger value="table"><Columns3 className="h-4 w-4 mr-1.5" /> Table</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {view === 'table' ? (
        isLoading ? (
          <TableSkeleton columns={columns.length} rows={5} />
        ) : customers.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mb-5">
              <Users className="h-8 w-8 text-primary" />
            </div>
            <h3 className="text-lg font-semibold mb-1.5">No customers found</h3>
            <p className="text-sm text-muted-foreground mb-6 max-w-xs">
              Start building your customer base by adding your first buyer or seller.
            </p>
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4 mr-2" /> Add Customer
            </Button>
          </div>
        ) : (
          <DataTable
            columns={columns}
            data={customers}
            isLoading={false}
            page={page}
            total={data?.total || 0}
            limit={12}
            onPageChange={setPage}
            onRowClick={(c) => navigate(`/customers/${c.id}`)}
          />
        )
      ) : (
        <>
          {isLoading ? (
            <GridSkeleton cards={6} />
          ) : customers.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mb-5">
                <Users className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-1.5">No customers found</h3>
              <p className="text-sm text-muted-foreground mb-6 max-w-xs">
                Start building your customer base by adding your first buyer or seller.
              </p>
              <Button onClick={() => setCreateOpen(true)}>
                <Plus className="h-4 w-4 mr-2" /> Add Customer
              </Button>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {customers.map((customer: any, index: number) => (
                <motion.div
                  key={customer.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.04, duration: 0.25, ease: "easeOut" as const }}
                >
                  <Card className="cursor-pointer border shadow-sm hover:shadow-xl transition-all duration-200 hover:-translate-y-1" onClick={() => navigate(`/customers/${customer.id}`)}>
                    <CardContent className="p-5 space-y-4">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-sm font-semibold text-primary shrink-0">
                            {customer.name ? customer.name.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase() : <Briefcase className="h-5 w-5" />}
                          </div>
                          <div className="min-w-0">
                            <h3 className="font-medium truncate">{customer.name}</h3>
                            <div className="mt-1">
                              {(() => {
                                const colorClass = customerTypeColors[customer.customerType] || ''
                                return <Badge className={cn(colorClass, 'border-none font-medium text-xs')}>{customer.customerType}</Badge>
                              })()}
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="space-y-1.5 text-sm text-muted-foreground">
                        {customer.email && (
                          <div className="flex items-center gap-2">
                            <Mail className="h-3.5 w-3.5 shrink-0" />
                            <span className="truncate">{customer.email}</span>
                          </div>
                        )}
                        {customer.phone && (
                          <div className="flex items-center gap-2">
                            <Phone className="h-3.5 w-3.5 shrink-0" />
                            <span>{customer.phone}</span>
                          </div>
                        )}
                      </div>
                      {customer.budget ? (
                        <div className="flex items-center gap-1.5 text-sm font-medium">
                          <DollarSign className="h-3.5 w-3.5 text-muted-foreground" />
                          ${customer.budget.toLocaleString()}
                        </div>
                      ) : null}
                      <div className="flex gap-3 text-xs text-muted-foreground pt-1 border-t border-border/50">
                        {customer._count?.deals > 0 && <span>{customer._count.deals} deals</span>}
                        {customer._count?.siteVisits > 0 && <span>{customer._count.siteVisits} visits</span>}
                        {(!customer._count?.deals && !customer._count?.siteVisits) && <span className="text-xs">No activity</span>}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
          {data?.total > 12 && (
            <div className="flex justify-center pt-4">
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)} className="mr-2">Previous</Button>
              <span className="text-sm text-muted-foreground py-1.5">Page {page} of {Math.ceil((data?.total || 0) / 12)}</span>
              <Button variant="outline" size="sm" disabled={page >= Math.ceil((data?.total || 0) / 12)} onClick={() => setPage(page + 1)} className="ml-2">Next</Button>
            </div>
          )}
        </>
      )}

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Add Customer</DialogTitle><DialogDescription>Add a new buyer or seller</DialogDescription></DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Name *</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Full name" /></div>
              <div className="space-y-2"><Label>Email</Label><Input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Email" /></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Phone</Label><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="Phone" /></div>
              <div className="space-y-2"><Label>Type</Label>
                <Select value={form.customerType} onValueChange={(v) => setForm({ ...form, customerType: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{customerTypes.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Budget</Label><Input type="number" value={form.budget || ''} onChange={(e) => setForm({ ...form, budget: Number(e.target.value) })} /></div>
              <div className="space-y-2"><Label>Timeline</Label><Input value={form.timeline} onChange={(e) => setForm({ ...form, timeline: e.target.value })} placeholder="e.g. 3 months" /></div>
            </div>
            <div className="space-y-2"><Label>Preferred Location</Label><Input value={form.preferredLocation} onChange={(e) => setForm({ ...form, preferredLocation: e.target.value })} /></div>
            <div className="space-y-2"><Label>Requirements</Label><Textarea value={form.requirements} onChange={(e) => setForm({ ...form, requirements: e.target.value })} placeholder="Customer requirements" /></div>
            <div className="space-y-2"><Label>Notes</Label><Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></div>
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
          <DialogHeader><DialogTitle>Edit Customer</DialogTitle><DialogDescription>Update customer information</DialogDescription></DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Name *</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
              <div className="space-y-2"><Label>Email</Label><Input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Phone</Label><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
              <div className="space-y-2"><Label>Type</Label>
                <Select value={form.customerType} onValueChange={(v) => setForm({ ...form, customerType: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{customerTypes.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Budget</Label><Input type="number" value={form.budget || ''} onChange={(e) => setForm({ ...form, budget: Number(e.target.value) })} /></div>
              <div className="space-y-2"><Label>Timeline</Label><Input value={form.timeline} onChange={(e) => setForm({ ...form, timeline: e.target.value })} /></div>
            </div>
            <div className="space-y-2"><Label>Preferred Location</Label><Input value={form.preferredLocation} onChange={(e) => setForm({ ...form, preferredLocation: e.target.value })} /></div>
            <div className="space-y-2"><Label>Requirements</Label><Textarea value={form.requirements} onChange={(e) => setForm({ ...form, requirements: e.target.value })} /></div>
            <div className="space-y-2"><Label>Notes</Label><Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button onClick={() => selectedCustomer && updateMutation.mutate({ id: selectedCustomer.id, body: form })} disabled={!form.name || updateMutation.isPending}>
              {updateMutation.isPending ? 'Saving...' : 'Save'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete Customer"
        description={`Are you sure you want to delete ${selectedCustomer?.name}? This action cannot be undone.`}
        onConfirm={() => selectedCustomer && deleteMutation.mutate(selectedCustomer.id)}
        loading={deleteMutation.isPending}
      />
    </motion.div>
  )
}
