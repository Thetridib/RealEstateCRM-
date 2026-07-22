import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { api } from '@/services/api'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Textarea } from '@/components/ui/textarea'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { DetailSkeleton } from '@/components/shared/PageSkeleton'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  ArrowLeft, Mail, Phone, DollarSign, MapPin, Calendar,
  Briefcase, Building2, Clock, Handshake, Eye, User, Activity,
  Edit3,
} from 'lucide-react'

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" as const } },
}

export function CustomerDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [newNote, setNewNote] = useState('')

  const { data: customer, isLoading } = useQuery({
    queryKey: ['customer', id],
    queryFn: () => api.customers.get(id!),
    enabled: !!id,
  })

  const { data: activitiesData } = useQuery({
    queryKey: ['activities-customer', id],
    queryFn: () => api.activities.list(`customerId=${id}`),
    enabled: !!id,
  })

  const addActivityMutation = useMutation({
    mutationFn: (body: any) => api.activities.create(body),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['activities-customer', id] }); setNewNote('') },
  })

  if (isLoading) return <DetailSkeleton />
  if (!customer) return (
    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center justify-center py-20">
      <div className="rounded-full bg-muted p-4 mb-4"><User className="h-8 w-8 text-muted-foreground" /></div>
      <h2 className="text-xl font-semibold mb-1">Customer Not Found</h2>
      <p className="text-sm text-muted-foreground mb-4">The customer you're looking for doesn't exist or has been removed.</p>
      <Button variant="outline" onClick={() => navigate('/customers')}><ArrowLeft className="h-4 w-4 mr-2" />Back to Customers</Button>
    </motion.div>
  )

  const activities = activitiesData?.activities || []

  const handleAddNote = () => {
    if (!newNote.trim()) return
    addActivityMutation.mutate({ type: 'NOTE', description: newNote, customerId: id })
  }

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
        <Button variant="ghost" size="icon" onClick={() => navigate('/customers')} className="shrink-0 rounded-full hover:bg-muted">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-semibold tracking-tight truncate">{customer.name}</h1>
            <Badge variant="secondary" className="font-medium">{customer.customerType}</Badge>
          </div>
          <p className="text-sm text-muted-foreground mt-1">Customer Details</p>
        </div>
        <Button variant="outline" size="sm" className="shrink-0 gap-1.5">
          <Edit3 className="h-4 w-4" />Edit
        </Button>
      </motion.div>

      <motion.div variants={itemVariants} className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card className="border shadow-sm hover:shadow-md transition-shadow duration-300">
            <CardHeader className="pb-3"><CardTitle className="text-base flex items-center gap-2"><User className="h-4 w-4 text-muted-foreground" />Contact Information</CardTitle></CardHeader>
            <CardContent>
              <div className="grid sm:grid-cols-2 gap-x-6 gap-y-4">
                <div className="space-y-1.5">
                  <span className="text-xs text-muted-foreground flex items-center gap-1.5"><Mail className="h-3.5 w-3.5" />Email</span>
                  <p className="text-sm font-medium">{customer.email || <span className="text-muted-foreground font-normal italic">Not provided</span>}</p>
                </div>
                <div className="space-y-1.5">
                  <span className="text-xs text-muted-foreground flex items-center gap-1.5"><Phone className="h-3.5 w-3.5" />Phone</span>
                  <p className="text-sm font-medium">{customer.phone || <span className="text-muted-foreground font-normal italic">Not provided</span>}</p>
                </div>
                <div className="space-y-1.5">
                  <span className="text-xs text-muted-foreground flex items-center gap-1.5"><DollarSign className="h-3.5 w-3.5" />Budget</span>
                  <p className="text-sm font-medium">{customer.budget ? `$${customer.budget.toLocaleString()}` : <span className="text-muted-foreground font-normal italic">Not specified</span>}</p>
                </div>
                <div className="space-y-1.5">
                  <span className="text-xs text-muted-foreground flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" />Preferred Location</span>
                  <p className="text-sm font-medium">{customer.preferredLocation || <span className="text-muted-foreground font-normal italic">Not specified</span>}</p>
                </div>
                <div className="space-y-1.5">
                  <span className="text-xs text-muted-foreground flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5" />Timeline</span>
                  <p className="text-sm font-medium">{customer.timeline || <span className="text-muted-foreground font-normal italic">Not specified</span>}</p>
                </div>
                <div className="space-y-1.5">
                  <span className="text-xs text-muted-foreground flex items-center gap-1.5"><Briefcase className="h-3.5 w-3.5" />Type</span>
                  <p className="text-sm font-medium">{customer.customerType}</p>
                </div>
              </div>
              {customer.requirements && (
                <div className="mt-5 pt-4 border-t">
                  <span className="text-xs text-muted-foreground font-medium">Requirements</span>
                  <p className="text-sm mt-1.5 leading-relaxed">{customer.requirements}</p>
                </div>
              )}
              {customer.notes && (
                <div className="mt-5 pt-4 border-t">
                  <span className="text-xs text-muted-foreground font-medium">Notes</span>
                  <p className="text-sm mt-1.5 leading-relaxed">{customer.notes}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {customer.deals && customer.deals.length > 0 && (
            <motion.div variants={itemVariants}>
              <Card className="border shadow-sm hover:shadow-md transition-shadow duration-300">
                <CardHeader className="pb-3"><CardTitle className="text-base flex items-center gap-2"><Handshake className="h-4 w-4 text-muted-foreground" />Linked Deals</CardTitle></CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {customer.deals.map((deal: any) => (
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
                            <p className="text-sm font-medium truncate">{deal.property?.name || 'Deal'}</p>
                            <p className="text-xs text-muted-foreground truncate">{deal.stage?.replace(/_/g, ' ')}</p>
                          </div>
                        </div>
                        <div className="text-right shrink-0 ml-3">
                          <p className="text-sm font-semibold tabular-nums">{deal.value ? `$${deal.value.toLocaleString()}` : '-'}</p>
                          <StatusBadge status={deal.stage} className="text-[10px] mt-0.5" />
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {customer.siteVisits && customer.siteVisits.length > 0 && (
            <motion.div variants={itemVariants}>
              <Card className="border shadow-sm hover:shadow-md transition-shadow duration-300">
                <CardHeader className="pb-3"><CardTitle className="text-base flex items-center gap-2"><Eye className="h-4 w-4 text-muted-foreground" />Site Visits</CardTitle></CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {customer.siteVisits.map((visit: any) => (
                      <div key={visit.id} className="flex items-center justify-between p-3.5 rounded-xl bg-muted/50 border border-transparent hover:border-border transition-colors">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="rounded-full bg-indigo-500/10 p-2 shrink-0">
                            <Building2 className="h-4 w-4 text-indigo-500" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-medium truncate">{visit.property?.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {new Date(visit.dateTime).toLocaleDateString()} at{' '}
                              {new Date(visit.dateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </p>
                          </div>
                        </div>
                        <StatusBadge status={visit.status} className="shrink-0 ml-3" />
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          <motion.div variants={itemVariants}>
            <Card className="border shadow-sm hover:shadow-md transition-shadow duration-300">
              <CardHeader className="pb-3 flex flex-row items-center justify-between flex-wrap gap-3">
                <CardTitle className="text-base flex items-center gap-2"><Activity className="h-4 w-4 text-muted-foreground" />Activity Timeline</CardTitle>
                <div className="flex items-center gap-2">
                  <Textarea placeholder="Add a note..." className="min-h-[36px] h-9 w-44 text-sm" value={newNote} onChange={(e) => setNewNote(e.target.value)} />
                  <Button size="sm" onClick={handleAddNote} disabled={!newNote.trim() || addActivityMutation.isPending}>Add Note</Button>
                </div>
              </CardHeader>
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
          </motion.div>
        </div>

        <div className="space-y-6">
          <motion.div variants={itemVariants}>
            <Card className="border shadow-sm hover:shadow-md transition-shadow duration-300">
              <CardHeader className="pb-3"><CardTitle className="text-base flex items-center gap-2"><Clock className="h-4 w-4 text-muted-foreground" />Quick Info</CardTitle></CardHeader>
              <CardContent className="space-y-0">
                <div className="flex items-center justify-between py-2.5 text-sm">
                  <span className="text-muted-foreground">Created</span>
                  <span className="font-medium tabular-nums">{new Date(customer.createdAt).toLocaleDateString()}</span>
                </div>
                <Separator />
                <div className="flex items-center justify-between py-2.5 text-sm">
                  <span className="text-muted-foreground">Deals</span>
                  <span className="font-medium">{customer.deals?.length || 0}</span>
                </div>
                <Separator />
                <div className="flex items-center justify-between py-2.5 text-sm">
                  <span className="text-muted-foreground">Site Visits</span>
                  <span className="font-medium">{customer.siteVisits?.length || 0}</span>
                </div>
                {customer.lead && (
                  <>
                    <Separator />
                    <div className="flex items-center justify-between py-2.5 text-sm">
                      <span className="text-muted-foreground">From Lead</span>
                      <Button variant="link" className="h-auto p-0 text-sm font-medium" onClick={() => navigate(`/leads/${customer.lead.id}`)}>{customer.lead.name}</Button>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </motion.div>
    </motion.div>
  )
}
