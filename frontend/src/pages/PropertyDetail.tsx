import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { api } from '@/services/api'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { DetailSkeleton } from '@/components/shared/PageSkeleton'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  ArrowLeft, Bed, Bath, Maximize2, MapPin, DollarSign,
  Building2, Home, Phone, Mail, User, Handshake,
  ChevronLeft, ChevronRight, X, Edit3, Expand, Clock,
} from 'lucide-react'

const propertyStatuses = ['AVAILABLE', 'RESERVED', 'SOLD'] as const

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" as const } },
}

export function PropertyDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [currentImage, setCurrentImage] = useState(0)
  const [fullscreen, setFullscreen] = useState(false)

  const { data: property, isLoading } = useQuery({
    queryKey: ['property', id],
    queryFn: () => api.properties.get(id!),
    enabled: !!id,
  })

  const updateMutation = useMutation({
    mutationFn: (body: any) => api.properties.update(id!, body),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['property', id] }); queryClient.invalidateQueries({ queryKey: ['properties'] }) },
  })

  if (isLoading) return <DetailSkeleton />
  if (!property) return (
    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center justify-center py-20">
      <div className="rounded-full bg-muted p-4 mb-4"><Home className="h-8 w-8 text-muted-foreground" /></div>
      <h2 className="text-xl font-semibold mb-1">Property Not Found</h2>
      <p className="text-sm text-muted-foreground mb-4">The property you're looking for doesn't exist or has been removed.</p>
      <Button variant="outline" onClick={() => navigate('/properties')}><ArrowLeft className="h-4 w-4 mr-2" />Back to Properties</Button>
    </motion.div>
  )

  const images = property.images?.length > 0 ? property.images : []

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-6">
      <motion.div variants={itemVariants} className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate('/properties')} className="shrink-0 rounded-full hover:bg-muted">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-semibold tracking-tight truncate">{property.name}</h1>
            <StatusBadge status={property.status} />
          </div>
          <p className="text-sm text-muted-foreground mt-1 truncate">{property.location || property.address}</p>
        </div>
        <Button variant="outline" size="sm" className="shrink-0 gap-1.5">
          <Edit3 className="h-4 w-4" />Edit
        </Button>
      </motion.div>

      {images.length > 0 && (
        <motion.div variants={itemVariants}>
          <Card className="border shadow-sm overflow-hidden hover:shadow-md transition-shadow duration-300">
            <div className="relative h-[320px] lg:h-[440px] bg-muted group">
              <AnimatePresence mode="wait">
                <motion.img
                  key={currentImage}
                  src={images[currentImage]}
                  alt={property.name}
                  className="h-full w-full object-cover"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                />
              </AnimatePresence>
              {images.length > 1 && (
                <>
                  <Button
                    variant="ghost" size="icon"
                    className="absolute left-3 top-1/2 -translate-y-1/2 bg-background/70 hover:bg-background/90 opacity-0 group-hover:opacity-100 transition-opacity rounded-full"
                    onClick={() => setCurrentImage((prev) => (prev - 1 + images.length) % images.length)}
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </Button>
                  <Button
                    variant="ghost" size="icon"
                    className="absolute right-3 top-1/2 -translate-y-1/2 bg-background/70 hover:bg-background/90 opacity-0 group-hover:opacity-100 transition-opacity rounded-full"
                    onClick={() => setCurrentImage((prev) => (prev + 1) % images.length)}
                  >
                    <ChevronRight className="h-5 w-5" />
                  </Button>
                  <Button
                    variant="ghost" size="icon"
                    className="absolute top-3 right-3 bg-background/70 hover:bg-background/90 opacity-0 group-hover:opacity-100 transition-opacity rounded-full"
                    onClick={() => setFullscreen(true)}
                  >
                    <Expand className="h-4 w-4" />
                  </Button>
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                    {images.map((_: string, idx: number) => (
                      <button
                        key={idx}
                        className={`h-2 rounded-full transition-all ${idx === currentImage ? 'w-6 bg-white' : 'w-2 bg-white/50 hover:bg-white/70'}`}
                        onClick={() => setCurrentImage(idx)}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>
            {images.length > 1 && (
              <div className="flex gap-2 p-3 overflow-x-auto scrollbar-thin">
                {images.map((img: string, idx: number) => (
                  <button
                    key={idx}
                    className={`shrink-0 h-16 w-20 rounded-lg overflow-hidden border-2 transition-all ${idx === currentImage ? 'border-primary ring-1 ring-primary/20' : 'border-transparent opacity-60 hover:opacity-100'}`}
                    onClick={() => setCurrentImage(idx)}
                  >
                    <img src={img} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </Card>
        </motion.div>
      )}

      <motion.div variants={itemVariants} className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card className="border shadow-sm hover:shadow-md transition-shadow duration-300">
            <CardHeader className="pb-3"><CardTitle className="text-base flex items-center gap-2"><Building2 className="h-4 w-4 text-muted-foreground" />Property Details</CardTitle></CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
                {[
                  { icon: Bed, label: 'Bedrooms', value: property.bedrooms, suffix: '' },
                  { icon: Bath, label: 'Bathrooms', value: property.bathrooms, suffix: '' },
                  { icon: Maximize2, label: 'Area', value: property.area, suffix: ' sq ft' },
                  { icon: DollarSign, label: 'Price', value: property.price ? `$${property.price.toLocaleString()}` : '-', suffix: '' },
                ].map((stat, i) => (
                  <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 + i * 0.08, duration: 0.4 }}
                    className="p-4 rounded-xl bg-muted/50 text-center border border-transparent hover:border-border transition-colors"
                  >
                    <stat.icon className="h-5 w-5 mx-auto text-muted-foreground mb-2" />
                    <p className="text-xl font-bold tabular-nums">{stat.value ?? '-'}{stat.suffix}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{stat.label}</p>
                  </motion.div>
                ))}
              </div>
              <div className="grid sm:grid-cols-2 gap-x-6 gap-y-4">
                <div className="space-y-1.5">
                  <span className="text-xs text-muted-foreground flex items-center gap-1.5"><Building2 className="h-3.5 w-3.5" />Property Type</span>
                  <p className="text-sm font-medium">{property.propertyType}</p>
                </div>
                <div className="space-y-1.5">
                  <span className="text-xs text-muted-foreground flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" />Address</span>
                  <p className="text-sm font-medium">{property.address || <span className="text-muted-foreground font-normal italic">Not specified</span>}</p>
                </div>
              </div>
              {property.description && (
                <div className="mt-5 pt-4 border-t">
                  <span className="text-xs text-muted-foreground font-medium">Description</span>
                  <p className="text-sm mt-1.5 leading-relaxed">{property.description}</p>
                </div>
              )}
              {property.amenities?.length > 0 && (
                <div className="mt-5 pt-4 border-t">
                  <span className="text-xs text-muted-foreground font-medium">Amenities</span>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {property.amenities.map((a: string, i: number) => (
                      <Badge key={i} variant="secondary" className="text-xs font-medium px-2.5 py-0.5">{a}</Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {property.deals && property.deals.length > 0 && (
            <motion.div variants={itemVariants}>
              <Card className="border shadow-sm hover:shadow-md transition-shadow duration-300">
                <CardHeader className="pb-3"><CardTitle className="text-base flex items-center gap-2"><Handshake className="h-4 w-4 text-muted-foreground" />Linked Deals</CardTitle></CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {property.deals.map((deal: any) => (
                      <motion.div
                        key={deal.id}
                        whileHover={{ scale: 1.01, x: 4 }}
                        className="flex items-center justify-between p-3.5 rounded-xl bg-muted/50 cursor-pointer hover:bg-muted/80 transition-colors border border-transparent hover:border-border"
                        onClick={() => navigate(`/deals/${deal.id}`)}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="rounded-full bg-primary/10 p-2 shrink-0">
                            <Handshake className="h-4 w-4 text-primary" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-medium truncate">{deal.customer?.name}</p>
                            <p className="text-xs text-muted-foreground truncate">{deal.stage?.replace(/_/g, ' ')}</p>
                          </div>
                        </div>
                        <div className="text-right shrink-0 ml-3">
                          <p className="text-sm font-semibold tabular-nums">{deal.value ? `$${deal.value.toLocaleString()}` : '-'}</p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </div>

        <div className="space-y-6">
          <motion.div variants={itemVariants}>
            <Card className="border shadow-sm hover:shadow-md transition-shadow duration-300">
              <CardHeader className="pb-3"><CardTitle className="text-base flex items-center gap-2"><ChevronRight className="h-4 w-4 text-muted-foreground" />Status</CardTitle></CardHeader>
              <CardContent>
                <Select value={property.status} onValueChange={(v) => updateMutation.mutate({ status: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {propertyStatuses.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                  </SelectContent>
                </Select>
              </CardContent>
            </Card>
          </motion.div>

          {property.ownerName && (
            <motion.div variants={itemVariants}>
              <Card className="border shadow-sm hover:shadow-md transition-shadow duration-300">
                <CardHeader className="pb-3"><CardTitle className="text-base flex items-center gap-2"><User className="h-4 w-4 text-muted-foreground" />Owner Information</CardTitle></CardHeader>
                <CardContent className="space-y-3.5">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10 ring-2 ring-muted">
                      <AvatarFallback className="bg-primary/10 text-primary">
                        {property.ownerName.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex items-center gap-2 text-sm font-medium"><User className="h-4 w-4 text-muted-foreground shrink-0" />{property.ownerName}</div>
                  </div>
                  {property.ownerPhone && <div className="flex items-center gap-2 text-sm pl-[52px]"><Phone className="h-4 w-4 text-muted-foreground shrink-0" />{property.ownerPhone}</div>}
                  {property.ownerEmail && <div className="flex items-center gap-2 text-sm pl-[52px]"><Mail className="h-4 w-4 text-muted-foreground shrink-0" />{property.ownerEmail}</div>}
                </CardContent>
              </Card>
            </motion.div>
          )}

          <motion.div variants={itemVariants}>
            <Card className="border shadow-sm hover:shadow-md transition-shadow duration-300">
              <CardHeader className="pb-3"><CardTitle className="text-base flex items-center gap-2"><Clock className="h-4 w-4 text-muted-foreground" />Quick Info</CardTitle></CardHeader>
              <CardContent className="space-y-0">
                <div className="flex items-center justify-between py-2.5 text-sm">
                  <span className="text-muted-foreground">Created</span>
                  <span className="font-medium tabular-nums">{new Date(property.createdAt).toLocaleDateString()}</span>
                </div>
                <Separator />
                <div className="flex items-center justify-between py-2.5 text-sm">
                  <span className="text-muted-foreground">Deals</span>
                  <span className="font-medium">{property._count?.deals || 0}</span>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </motion.div>

      <AnimatePresence>
        {fullscreen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center"
            onClick={() => setFullscreen(false)}
          >
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-4 right-4 text-white hover:bg-white/20 rounded-full"
              onClick={() => setFullscreen(false)}
            >
              <X className="h-6 w-6" />
            </Button>
            <motion.img
              key={currentImage}
              src={images[currentImage]}
              alt={property.name}
              className="max-h-[90vh] max-w-[90vw] object-contain"
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.85, opacity: 0 }}
              transition={{ duration: 0.3 }}
              onClick={(e) => e.stopPropagation()}
            />
            {images.length > 1 && (
              <>
                <Button
                  variant="ghost" size="icon"
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-white hover:bg-white/20 rounded-full"
                  onClick={(e) => { e.stopPropagation(); setCurrentImage((prev) => (prev - 1 + images.length) % images.length) }}
                >
                  <ChevronLeft className="h-8 w-8" />
                </Button>
                <Button
                  variant="ghost" size="icon"
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-white hover:bg-white/20 rounded-full"
                  onClick={(e) => { e.stopPropagation(); setCurrentImage((prev) => (prev + 1) % images.length) }}
                >
                  <ChevronRight className="h-8 w-8" />
                </Button>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
