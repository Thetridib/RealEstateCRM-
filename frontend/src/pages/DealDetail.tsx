import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { api } from '@/services/api'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { DetailSkeleton } from '@/components/shared/PageSkeleton'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  ArrowLeft, DollarSign, Calendar, TrendingUp, User, Building2,
  Handshake, Target, Phone, Clock, Activity, Edit3, CheckCircle2,
} from 'lucide-react'

const dealStages = ['INQUIRY', 'QUALIFICATION', 'PROPERTY_VISIT', 'OFFER', 'NEGOTIATION', 'BOOKING', 'CLOSED_WON', 'CLOSED_LOST'] as const
const stageLabels: Record<string, string> = {
  INQUIRY: 'Inquiry', QUALIFICATION: 'Qualification', PROPERTY_VISIT: 'Property Visit',
  OFFER: 'Offer', NEGOTIATION: 'Negotiation', BOOKING: 'Booking',
  CLOSED_WON: 'Closed Won', CLOSED_LOST: 'Closed Lost',
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" as const } },
}

export function DealDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const { data: deal, isLoading } = useQuery({
    queryKey: ['deal', id],
    queryFn: () => api.deals.get(id!),
    enabled: !!id,
  })

  const { data: activitiesData } = useQuery({
    queryKey: ['activities-deal', id],
    queryFn: () => api.activities.list(`dealId=${id}`),
    enabled: !!id,
  })

  const updateMutation = useMutation({
    mutationFn: (body: any) => api.deals.update(id!, body),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['deal', id] }); queryClient.invalidateQueries({ queryKey: ['deals'] }) },
  })

  if (isLoading) return <DetailSkeleton />
  if (!deal) return (
    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center justify-center py-20">
      <div className="rounded-full bg-muted p-4 mb-4"><Handshake className="h-8 w-8 text-muted-foreground" /></div>
      <h2 className="text-xl font-semibold mb-1">Deal Not Found</h2>
      <p className="text-sm text-muted-foreground mb-4">The deal you're looking for doesn't exist or has been removed.</p>
      <Button variant="outline" onClick={() => navigate('/deals')}><ArrowLeft className="h-4 w-4 mr-2" />Back to Deals</Button>
    </motion.div>
  )

  const activities = activitiesData?.activities || []
  const stageIndex = dealStages.indexOf(deal.stage)
  const progressPercent = stageIndex >= 0 ? Math.round((stageIndex / (dealStages.length - 1)) * 100) : 0

  const timeAgo = (date: string) => {
    const diff = Date.now() - new Date(date).getTime()
    const mins = Math.floor(diff / 60000)
    if (mins < 1) return 'Just now'
    if (mins < 60) return `${mins}m ago`
    const hours = Math.floor(mins / 60)
    if (hours < 24) return `${hours}h ago`
    const days = Math.floor(hours / 24)
    if (days < 7) return `${days}d ago`
    return new Date(date).toLocaleDateString()
  }

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-6">
      <motion.div variants={itemVariants} className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate('/deals')} className="shrink-0 rounded-full hover:bg-muted">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-semibold tracking-tight truncate">{deal.customer?.name}</h1>
            <StatusBadge status={deal.stage} />
          </div>
          <p className="text-sm text-muted-foreground mt-1">Deal Details</p>
        </div>
        <Button variant="outline" size="sm" className="shrink-0 gap-1.5">
          <Edit3 className="h-4 w-4" />Edit
        </Button>
      </motion.div>

      <motion.div variants={itemVariants}>
        <Card className="border shadow-sm hover:shadow-md transition-shadow duration-300">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-muted-foreground">Pipeline Progress</span>
              <span className="text-sm font-semibold tabular-nums">{progressPercent}%</span>
            </div>
            <div className="h-2.5 rounded-full bg-muted overflow-hidden mb-4">
              <motion.div
                className="h-full rounded-full bg-primary"
                initial={{ width: 0 }}
                animate={{ width: `${progressPercent}%` }}
                transition={{ duration: 1, delay: 0.2, ease: "easeOut" as const }}
              />
            </div>
            <div className="flex justify-between">
              {dealStages.map((s, i) => {
                const isActive = i <= stageIndex
                const isCurrent = i === stageIndex
                return (
                  <div key={s} className="flex flex-col items-center relative" style={{ width: `${100 / dealStages.length}%` }}>
                    <div className="flex items-center w-full mb-1.5">
                      <div className={`h-0.5 flex-1 ${i === 0 ? 'invisible' : ''} ${i <= stageIndex ? 'bg-primary' : 'bg-muted-foreground/20'}`} />
                    </div>
                    <motion.div
                      whileHover={{ scale: 1.2 }}
                      className={`h-5 w-5 rounded-full border-2 flex items-center justify-center transition-colors z-10
                        ${isCurrent ? 'border-primary bg-primary text-primary-foreground ring-2 ring-primary/20' : ''}
                        ${isActive && !isCurrent ? 'border-primary bg-primary/10' : ''}
                        ${!isActive ? 'border-muted-foreground/20 bg-muted' : ''}
                      `}
                    >
                      {isCurrent && <div className="h-2 w-2 rounded-full bg-primary-foreground" />}
                      {isActive && !isCurrent && <CheckCircle2 className="h-3 w-3 text-primary" />}
                    </motion.div>
                    <span className={`text-[9px] text-center leading-tight mt-1 px-0.5
                      ${isCurrent ? 'text-primary font-bold' : ''}
                      ${isActive && !isCurrent ? 'text-primary font-medium' : ''}
                      ${!isActive ? 'text-muted-foreground' : ''}
                    `}>
                      {stageLabels[s]}
                    </span>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div variants={itemVariants} className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card className="border shadow-sm hover:shadow-md transition-shadow duration-300">
            <CardHeader className="pb-3"><CardTitle className="text-base flex items-center gap-2"><DollarSign className="h-4 w-4 text-muted-foreground" />Deal Information</CardTitle></CardHeader>
            <CardContent>
              <div className="grid sm:grid-cols-2 gap-x-6 gap-y-4">
                <div className="space-y-1.5">
                  <span className="text-xs text-muted-foreground flex items-center gap-1.5"><DollarSign className="h-3.5 w-3.5" />Deal Value</span>
                  <p className="text-base font-bold tabular-nums">{deal.value ? `$${deal.value.toLocaleString()}` : <span className="text-muted-foreground font-normal italic">Not set</span>}</p>
                </div>
                <div className="space-y-1.5">
                  <span className="text-xs text-muted-foreground flex items-center gap-1.5"><Target className="h-3.5 w-3.5" />Probability</span>
                  <p className="text-base font-bold tabular-nums">{deal.probability != null ? `${deal.probability}%` : <span className="text-muted-foreground font-normal italic">Not set</span>}</p>
                </div>
                <div className="space-y-1.5">
                  <span className="text-xs text-muted-foreground flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5" />Expected Close</span>
                  <p className="text-sm font-medium">{deal.expectedCloseDate ? new Date(deal.expectedCloseDate).toLocaleDateString() : <span className="text-muted-foreground font-normal italic">Not set</span>}</p>
                </div>
                <div className="space-y-1.5">
                  <span className="text-xs text-muted-foreground flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5" />Closed Date</span>
                  <p className="text-sm font-medium">{deal.closingDate ? new Date(deal.closingDate).toLocaleDateString() : <span className="text-muted-foreground font-normal italic">Not closed</span>}</p>
                </div>
              </div>
              {deal.notes && (
                <div className="mt-5 pt-4 border-t">
                  <span className="text-xs text-muted-foreground font-medium">Notes</span>
                  <p className="text-sm mt-1.5 leading-relaxed">{deal.notes}</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border shadow-sm hover:shadow-md transition-shadow duration-300">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2"><TrendingUp className="h-4 w-4 text-muted-foreground" />Update Stage</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col sm:flex-row items-start sm:items-end gap-4">
                <div className="space-y-2 w-full sm:w-auto sm:min-w-[200px]">
                  <Label className="text-xs text-muted-foreground">Stage</Label>
                  <Select value={deal.stage} onValueChange={(v) => updateMutation.mutate({ stage: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {dealStages.map((s) => <SelectItem key={s} value={s}>{stageLabels[s]}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2 flex-1">
                  <Label className="text-xs text-muted-foreground">Value ($)</Label>
                  <Input type="number" value={deal.value || ''} onChange={(e) => updateMutation.mutate({ value: Number(e.target.value) })} className="h-9" />
                </div>
                <div className="space-y-2 flex-1">
                  <Label className="text-xs text-muted-foreground">Probability (%)</Label>
                  <Input type="number" min="0" max="100" value={deal.probability || ''} onChange={(e) => updateMutation.mutate({ probability: Number(e.target.value) })} className="h-9" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border shadow-sm hover:shadow-md transition-shadow duration-300">
            <CardHeader className="pb-3"><CardTitle className="text-base flex items-center gap-2"><Activity className="h-4 w-4 text-muted-foreground" />Activity Timeline</CardTitle></CardHeader>
            <CardContent>
              {activities.length === 0 ? (
                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-sm text-muted-foreground py-8 text-center">No activity yet</motion.p>
              ) : (
                <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-0">
                  {activities.map((activity: any, idx: number) => (
                    <motion.div key={activity.id} variants={itemVariants} className="relative flex gap-4 pb-6 last:pb-0">
                      <div className="flex flex-col items-center">
                        <Avatar className="h-8 w-8 ring-2 ring-background">
                          <AvatarFallback className="text-xs bg-primary/10 text-primary">{activity.user?.name ? activity.user.name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2) : 'SY'}</AvatarFallback>
                        </Avatar>
                        {idx < activities.length - 1 && <div className="w-px flex-1 bg-border mt-1" />}
                      </div>
                      <div className="flex-1 min-w-0 pt-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-semibold">{activity.user?.name || 'System'}</span>
                          <span className="text-xs text-muted-foreground">{timeAgo(activity.createdAt)}</span>
                        </div>
                        <p className="text-sm text-muted-foreground mt-0.5 leading-relaxed">{activity.description}</p>
                      </div>
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <motion.div variants={itemVariants}>
            <Card className="border shadow-sm hover:shadow-md transition-shadow duration-300">
              <CardHeader className="pb-3"><CardTitle className="text-base flex items-center gap-2"><User className="h-4 w-4 text-muted-foreground" />Linked Customer</CardTitle></CardHeader>
              <CardContent>
                <div className="flex items-center gap-3 mb-3">
                  <Avatar className="h-10 w-10 ring-2 ring-muted">
                    <AvatarFallback className="bg-primary/10 text-primary">
                      {deal.customer?.name ? deal.customer.name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2) : '?'}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold truncate">{deal.customer?.name}</p>
                    {deal.customer?.email && <p className="text-xs text-muted-foreground truncate">{deal.customer.email}</p>}
                  </div>
                </div>
                {deal.customer?.phone && (
                  <div className="flex items-center gap-2 text-xs text-muted-foreground mb-3 pl-[52px]"><Phone className="h-3 w-3" />{deal.customer.phone}</div>
                )}
                <Button variant="outline" size="sm" className="w-full gap-1.5" onClick={() => navigate(`/customers/${deal.customerId}`)}>
                  <User className="h-3.5 w-3.5" /> View Customer
                </Button>
              </CardContent>
            </Card>
          </motion.div>

          {deal.property && (
            <motion.div variants={itemVariants}>
              <Card className="border shadow-sm hover:shadow-md transition-shadow duration-300">
                <CardHeader className="pb-3"><CardTitle className="text-base flex items-center gap-2"><Building2 className="h-4 w-4 text-muted-foreground" />Linked Property</CardTitle></CardHeader>
                <CardContent>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="h-10 w-10 rounded-lg bg-indigo-500/10 flex items-center justify-center ring-2 ring-muted shrink-0">
                      <Building2 className="h-5 w-5 text-indigo-500" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate">{deal.property.name}</p>
                      <p className="text-xs text-muted-foreground tabular-nums">${deal.property.price?.toLocaleString()}</p>
                    </div>
                  </div>
                  <Button variant="outline" size="sm" className="w-full gap-1.5" onClick={() => navigate(`/properties/${deal.propertyId}`)}>
                    <Building2 className="h-3.5 w-3.5" /> View Property
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {deal.owner && (
            <motion.div variants={itemVariants}>
              <Card className="border shadow-sm hover:shadow-md transition-shadow duration-300">
                <CardHeader className="pb-3"><CardTitle className="text-base flex items-center gap-2"><User className="h-4 w-4 text-muted-foreground" />Assigned Agent</CardTitle></CardHeader>
                <CardContent>
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10 ring-2 ring-muted">
                      <AvatarFallback className="bg-primary/10 text-primary">
                        {deal.owner.name ? deal.owner.name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2) : '?'}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate">{deal.owner.name}</p>
                    </div>
                  </div>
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
                  <span className="font-medium tabular-nums">{new Date(deal.createdAt).toLocaleDateString()}</span>
                </div>
                <Separator />
                <div className="flex items-center justify-between py-2.5 text-sm">
                  <span className="text-muted-foreground">Updated</span>
                  <span className="font-medium tabular-nums">{new Date(deal.updatedAt).toLocaleDateString()}</span>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </motion.div>
    </motion.div>
  )
}
