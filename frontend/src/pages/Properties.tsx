import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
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
import { DataTable } from '@/components/shared/DataTable'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { GridSkeleton, TableSkeleton } from '@/components/shared/PageSkeleton'
import {
  Plus, Search, Building2, Bed, Bath, Maximize2, MapPin,
  MoreHorizontal, Edit, Trash2, Eye, LayoutList, Columns3, DollarSign,
  Home, Warehouse, LandPlot, Building, Hotel,
} from 'lucide-react'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'

const propertyStatuses = ['AVAILABLE', 'RESERVED', 'SOLD'] as const
const propertyTypes = ['APARTMENT', 'VILLA', 'HOUSE', 'COMMERCIAL', 'LAND', 'PENTHOUSE', 'STUDIO'] as const

const defaultForm = { name: '', description: '', price: 0, propertyType: 'APARTMENT', status: 'AVAILABLE', bedrooms: 0, bathrooms: 0, area: 0, address: '', location: '', ownerName: '', ownerPhone: '', ownerEmail: '', amenities: [] as string[], images: [] as string[] }

const propertyTypeIcons: Record<string, typeof Building2> = {
  APARTMENT: Building, VILLA: Home, HOUSE: Building2, COMMERCIAL: Warehouse,
  LAND: LandPlot, PENTHOUSE: Hotel, STUDIO: Building,
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.07 } },
}

const cardVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: "easeOut" as const } },
}

const pageTransition = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.35, ease: "easeOut" as const } },
}

export function Properties() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [view, setView] = useState<'grid' | 'table'>('grid')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const [page, setPage] = useState(1)
  const [createOpen, setCreateOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [selectedProperty, setSelectedProperty] = useState<any>(null)
  const [form, setForm] = useState(defaultForm)
  const [imgErrors, setImgErrors] = useState<Set<string>>(new Set())

  const params = new URLSearchParams()
  if (search) params.set('search', search)
  if (statusFilter) params.set('status', statusFilter)
  if (typeFilter) params.set('propertyType', typeFilter)
  params.set('page', String(page))
  params.set('limit', '12')

  const { data, isLoading } = useQuery({
    queryKey: ['properties', params.toString()],
    queryFn: () => api.properties.list(params.toString()),
  })

  const createMutation = useMutation({
    mutationFn: (body: any) => api.properties.create(body),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['properties'] }); setCreateOpen(false); setForm(defaultForm) },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, body }: { id: string; body: any }) => api.properties.update(id, body),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['properties'] }); setEditOpen(false); setSelectedProperty(null) },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.properties.delete(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['properties'] }); setDeleteOpen(false); setSelectedProperty(null) },
  })

  const properties = data?.properties || []

  const openEdit = (p: any) => {
    setSelectedProperty(p)
    setForm({
      name: p.name || '',
      description: p.description || '',
      price: p.price || 0,
      propertyType: p.propertyType || 'APARTMENT',
      status: p.status || 'AVAILABLE',
      bedrooms: p.bedrooms || 0,
      bathrooms: p.bathrooms || 0,
      area: p.area || 0,
      address: p.address || '',
      location: p.location || '',
      ownerName: p.ownerName || '',
      ownerPhone: p.ownerPhone || '',
      ownerEmail: p.ownerEmail || '',
      amenities: p.amenities || [],
      images: p.images || [],
    })
    setEditOpen(true)
  }

  const handleImgError = (id: string) => {
    setImgErrors((prev) => new Set(prev).add(id))
  }

  const PropertyImage = ({ property }: { property: any }) => {
    const hasError = imgErrors.has(property.id)
    const imgSrc = property.images?.[0]

    if (imgSrc && !hasError) {
      return (
        <div className="relative h-full w-full">
          <img
            src={imgSrc}
            alt={property.name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
            onError={() => handleImgError(property.id)}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
        </div>
      )
    }

    return (
      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-muted/80 to-muted">
        <div className="flex flex-col items-center gap-1.5 opacity-60">
          <Building2 className="h-8 w-8 text-muted-foreground" />
          <span className="text-[10px] font-medium text-muted-foreground">No Image</span>
        </div>
      </div>
    )
  }

  const columns = [
    {
      key: 'name',
      header: 'Property',
      render: (p: any) => (
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-lg bg-muted flex items-center justify-center shrink-0">
            {(() => {
              const Icon = propertyTypeIcons[p.propertyType] || Building2
              return <Icon className="h-4 w-4 text-muted-foreground" />
            })()}
          </div>
          <div className="min-w-0">
            <p className="font-medium text-sm leading-tight">{p.name}</p>
            <p className="text-xs text-muted-foreground truncate mt-0.5 flex items-center gap-1">
              <MapPin className="h-3 w-3 shrink-0" />
              {p.location || p.address || '—'}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'propertyType',
      header: 'Type',
      render: (p: any) => {
        const TypeIcon = propertyTypeIcons[p.propertyType] || Building2
        return (
          <div className="flex items-center gap-1.5 text-sm">
            <TypeIcon className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="capitalize">{p.propertyType?.toLowerCase()}</span>
          </div>
        )
      },
    },
    {
      key: 'price',
      header: 'Price',
      render: (p: any) => (
        <span className="font-semibold text-sm tabular-nums">${p.price.toLocaleString()}</span>
      ),
    },
    {
      key: 'details',
      header: 'Details',
      render: (p: any) => (
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          {p.bedrooms != null && (
            <span className="flex items-center gap-1">
              <Bed className="h-3 w-3" />
              {p.bedrooms}
            </span>
          )}
          {p.bathrooms != null && (
            <span className="flex items-center gap-1">
              <Bath className="h-3 w-3" />
              {p.bathrooms}
            </span>
          )}
          {p.area && (
            <span className="flex items-center gap-1">
              <Maximize2 className="h-3 w-3" />
              {p.area}
            </span>
          )}
        </div>
      ),
    },
    { key: 'status', header: 'Status', render: (p: any) => <StatusBadge status={p.status} /> },
    {
      key: 'actions',
      header: '',
      className: 'w-[60px]',
      render: (p: any) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-[140px]">
            <DropdownMenuItem onClick={() => navigate(`/properties/${p.id}`)}>
              <Eye className="mr-2 h-4 w-4" /> View
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => openEdit(p)}>
              <Edit className="mr-2 h-4 w-4" /> Edit
            </DropdownMenuItem>
            <DropdownMenuItem className="text-destructive" onClick={() => { setSelectedProperty(p); setDeleteOpen(true) }}>
              <Trash2 className="mr-2 h-4 w-4" /> Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ]

  return (
    <motion.div {...pageTransition} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Properties</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage property inventory</p>
        </div>
        <Button className="gap-2 shrink-0" onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" /> Add Property
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search properties..."
              className="pl-9 h-9"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1) }}
            />
          </div>
          <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setPage(1) }}>
            <SelectTrigger className="w-full sm:w-[130px] h-9">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value=" ">All Status</SelectItem>
              {propertyStatuses.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={typeFilter} onValueChange={(v) => { setTypeFilter(v); setPage(1) }}>
            <SelectTrigger className="w-full sm:w-[140px] h-9">
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value=" ">All Types</SelectItem>
              {propertyTypes.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <Tabs value={view} onValueChange={(v) => setView(v as 'grid' | 'table')}>
          <TabsList className="h-9">
            <TabsTrigger value="grid" className="h-7 gap-1.5 text-xs">
              <LayoutList className="h-3.5 w-3.5" /> Grid
            </TabsTrigger>
            <TabsTrigger value="table" className="h-7 gap-1.5 text-xs">
              <Columns3 className="h-3.5 w-3.5" /> Table
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {view === 'table' ? (
        isLoading ? (
          <TableSkeleton columns={6} rows={8} />
        ) : (
          <DataTable
            columns={columns}
            data={properties}
            isLoading={false}
            page={page}
            total={data?.total || 0}
            limit={12}
            onPageChange={setPage}
            onRowClick={(p) => navigate(`/properties/${p.id}`)}
            emptyMessage="No properties found"
          />
        )
      ) : (
        <>
          {isLoading ? (
            <GridSkeleton cards={6} />
          ) : properties.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center justify-center py-16 text-center"
            >
              <div className="rounded-full bg-muted p-4 mb-4">
                <Building2 className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold">No properties</h3>
              <p className="text-sm text-muted-foreground mt-1 mb-6 max-w-sm">
                Get started by adding your first property to the inventory.
              </p>
              <Button className="gap-2" onClick={() => setCreateOpen(true)}>
                <Plus className="h-4 w-4" /> Add Property
              </Button>
            </motion.div>
          ) : (
            <>
              <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="grid gap-5 md:grid-cols-2 lg:grid-cols-3"
              >
                {properties.map((property: any) => {
                  const TypeIcon = propertyTypeIcons[property.propertyType] || Building2
                  return (
                    <motion.div key={property.id} variants={cardVariants}>
                      <Card
                        className="group cursor-pointer overflow-hidden border-none shadow-sm transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5"
                        onClick={() => navigate(`/properties/${property.id}`)}
                      >
                        <div className="relative aspect-video overflow-hidden bg-muted">
                          <PropertyImage property={property} />
                          <div className="absolute top-2 right-2 z-10">
                            <StatusBadge status={property.status} />
                          </div>
                          <div className="absolute top-2 left-2 z-10">
                            <div className="flex items-center gap-1 rounded-md bg-background/80 backdrop-blur-sm px-2 py-1 text-xs font-medium">
                              <TypeIcon className="h-3 w-3" />
                              <span className="capitalize">{property.propertyType?.toLowerCase()}</span>
                            </div>
                          </div>
                        </div>
                        <CardContent className="p-4 space-y-3">
                          <div className="space-y-1">
                            <h3 className="font-semibold leading-tight truncate">{property.name}</h3>
                            <p className="text-xs text-muted-foreground truncate flex items-center gap-1">
                              <MapPin className="h-3 w-3 shrink-0" />
                              {property.location || property.address || '—'}
                            </p>
                          </div>
                          <Separator />
                          <div className="flex items-baseline gap-1.5">
                            <DollarSign className="h-4 w-4 text-muted-foreground shrink-0" />
                            <span className="text-xl font-bold tabular-nums">{property.price.toLocaleString()}</span>
                          </div>
                          <div className="flex items-center gap-3 text-xs text-muted-foreground">
                            {property.bedrooms != null && (
                              <span className="flex items-center gap-1">
                                <Bed className="h-3.5 w-3.5" /> {property.bedrooms}
                              </span>
                            )}
                            {property.bathrooms != null && (
                              <span className="flex items-center gap-1">
                                <Bath className="h-3.5 w-3.5" /> {property.bathrooms}
                              </span>
                            )}
                            {property.area && (
                              <span className="flex items-center gap-1">
                                <Maximize2 className="h-3.5 w-3.5" /> {property.area} sqft
                              </span>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  )
                })}
              </motion.div>
              {data?.total > 12 && (
                <div className="flex items-center justify-between pt-2">
                  <p className="text-sm text-muted-foreground">
                    Showing {(page - 1) * 12 + 1}–{Math.min(page * 12, data?.total || 0)} of {data?.total}
                  </p>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8"
                      disabled={page <= 1}
                      onClick={() => setPage(page - 1)}
                    >
                      Previous
                    </Button>
                    <span className="text-sm text-muted-foreground px-3 tabular-nums">
                      Page {page} of {Math.ceil((data?.total || 0) / 12)}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8"
                      disabled={page >= Math.ceil((data?.total || 0) / 12)}
                      onClick={() => setPage(page + 1)}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </>
      )}

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>Add Property</DialogTitle>
            <DialogDescription>Add a new property to inventory</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4 max-h-[65vh] overflow-y-auto pr-1">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Name <span className="text-destructive">*</span></Label>
                <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Property name" />
              </div>
              <div className="space-y-2">
                <Label>Price <span className="text-destructive">*</span></Label>
                <Input type="number" value={form.price || ''} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} placeholder="0" />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Type</Label>
                <Select value={form.propertyType} onValueChange={(v) => setForm({ ...form, propertyType: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{propertyTypes.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{propertyStatuses.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Area (sqft)</Label>
                <Input type="number" value={form.area || ''} onChange={(e) => setForm({ ...form, area: Number(e.target.value) })} placeholder="0" />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Bedrooms</Label>
                <Input type="number" value={form.bedrooms || ''} onChange={(e) => setForm({ ...form, bedrooms: Number(e.target.value) })} placeholder="0" />
              </div>
              <div className="space-y-2">
                <Label>Bathrooms</Label>
                <Input type="number" value={form.bathrooms || ''} onChange={(e) => setForm({ ...form, bathrooms: Number(e.target.value) })} placeholder="0" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Address</Label>
                <Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Street address" />
              </div>
              <div className="space-y-2">
                <Label>Location</Label>
                <Input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="City / Area" />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Property description..." className="min-h-[80px]" />
            </div>
            <Separator />
            <p className="text-xs font-medium text-muted-foreground">Owner Information</p>
            <div className="space-y-2">
              <Label>Owner Name</Label>
              <Input value={form.ownerName} onChange={(e) => setForm({ ...form, ownerName: e.target.value })} placeholder="Full name" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Owner Phone</Label>
                <Input value={form.ownerPhone} onChange={(e) => setForm({ ...form, ownerPhone: e.target.value })} placeholder="Phone number" />
              </div>
              <div className="space-y-2">
                <Label>Owner Email</Label>
                <Input value={form.ownerEmail} onChange={(e) => setForm({ ...form, ownerEmail: e.target.value })} placeholder="Email address" />
              </div>
            </div>
            <Separator />
            <div className="space-y-2">
              <Label>Image URLs</Label>
              <Input value={form.images.join(', ')} onChange={(e) => setForm({ ...form, images: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })} placeholder="https://..." />
              <p className="text-[10px] text-muted-foreground">Separate multiple URLs with commas</p>
            </div>
            <div className="space-y-2">
              <Label>Amenities</Label>
              <Input value={form.amenities.join(', ')} onChange={(e) => setForm({ ...form, amenities: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })} placeholder="Pool, Gym, Parking" />
              <p className="text-[10px] text-muted-foreground">Separate multiple amenities with commas</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button onClick={() => createMutation.mutate(form)} disabled={!form.name || !form.price || createMutation.isPending}>
              {createMutation.isPending ? 'Creating…' : 'Create Property'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>Edit Property</DialogTitle>
            <DialogDescription>Update property information</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4 max-h-[65vh] overflow-y-auto pr-1">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Name <span className="text-destructive">*</span></Label>
                <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Price <span className="text-destructive">*</span></Label>
                <Input type="number" value={form.price || ''} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Type</Label>
                <Select value={form.propertyType} onValueChange={(v) => setForm({ ...form, propertyType: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{propertyTypes.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{propertyStatuses.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Area (sqft)</Label>
                <Input type="number" value={form.area || ''} onChange={(e) => setForm({ ...form, area: Number(e.target.value) })} />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Bedrooms</Label>
                <Input type="number" value={form.bedrooms || ''} onChange={(e) => setForm({ ...form, bedrooms: Number(e.target.value) })} />
              </div>
              <div className="space-y-2">
                <Label>Bathrooms</Label>
                <Input type="number" value={form.bathrooms || ''} onChange={(e) => setForm({ ...form, bathrooms: Number(e.target.value) })} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Address</Label>
                <Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Location</Label>
                <Input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="min-h-[80px]" />
            </div>
            <Separator />
            <p className="text-xs font-medium text-muted-foreground">Owner Information</p>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Owner Name</Label>
                <Input value={form.ownerName} onChange={(e) => setForm({ ...form, ownerName: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Owner Phone</Label>
                <Input value={form.ownerPhone} onChange={(e) => setForm({ ...form, ownerPhone: e.target.value })} />
              </div>
            </div>
            <Separator />
            <div className="space-y-2">
              <Label>Image URLs</Label>
              <Input value={form.images.join(', ')} onChange={(e) => setForm({ ...form, images: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })} />
            </div>
            <div className="space-y-2">
              <Label>Amenities</Label>
              <Input value={form.amenities.join(', ')} onChange={(e) => setForm({ ...form, amenities: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button onClick={() => selectedProperty && updateMutation.mutate({ id: selectedProperty.id, body: form })} disabled={!form.name || !form.price || updateMutation.isPending}>
              {updateMutation.isPending ? 'Saving…' : 'Save Changes'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete Property"
        description={`Are you sure you want to delete ${selectedProperty?.name}? This action cannot be undone.`}
        onConfirm={() => selectedProperty && deleteMutation.mutate(selectedProperty.id)}
        loading={deleteMutation.isPending}
      />
    </motion.div>
  )
}
