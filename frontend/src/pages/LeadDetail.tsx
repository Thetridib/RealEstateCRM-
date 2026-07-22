import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { api } from '@/services/api'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { DetailSkeleton } from '@/components/shared/PageSkeleton'
import {
  ArrowLeft, Mail, Phone, DollarSign, MapPin, TrendingUp,
  User, Building2, Clock, Activity, Target,
  Edit3, ChevronRight,
} from 'lucide-react'

const leadStatuses = ['NEW', 'CONTACTED', 'QUALIFIED', 'SITE_VISIT_SCHEDULED', 'NEGOTIATION', 'CONVERTED', 'LOST'] as const

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" as const } },
}

export function LeadDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [newNote, setNewNote] = useState('')

  const { data: lead, isLoading } = useQuery({
    queryKey: ['lead', id],
    queryFn: () => api.leads.get(id!),
    enabled: !!id,
  })

  const { data: usersData } = useQuery({
    queryKey: ['users'],
    queryFn: () => api.users.list(),
  })

  const { data: activitiesData } = useQuery({
    queryKey: ['activities', id],
    queryFn: () => api.activities.list(`leadId=${id}`),
    enabled: !!id,
  })

  const updateMutation = useMutation({
    mutationFn: (body: any) => api.leads.update(id!, body),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['lead', id] }); queryClient.invalidateQueries({ queryKey: ['leads'] }) },
  })

  const addActivityMutation = useMutation({
    mutationFn: (body: any) => api.activities.create(body),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['activities', id] }); setNewNote('') },
  })

  if (isLoading) return <DetailSkeleton />
  if (!lead) return (
    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center justify-center py-20">
      <div className="rounded-full bg-muted p-4 mb-4"><User className="h-8 w-8 text-muted-foreground" /></div>
      <h2 className="text-xl font-semibold mb-1">Lead Not Found</h2>
      <p className="text-sm text-muted-foreground mb-4">The lead you're looking for doesn't exist or has been removed.</p>
      <Button variant="outline" onClick={() => navigate('/leads')}><ArrowLeft className="h-4 w-4 mr-2" />Back to Leads</Button>
    </motion.div>
  )

  const users = usersData?.users || []
  const activities = activitiesData?.activities || []

  const handleAddNote = () => {
    if (!newNote.trim()) return
    addActivityMutation.mutate({
      type: 'NOTE',
      description: newNote,
      leadId: id,
    })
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
        <Button variant="ghost" size="icon" onClick={() => navigate('/leads')} className="shrink-0 rounded-full hover:bg-muted">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-semibold tracking-tight truncate">{lead.name}</h1>
            <StatusBadge status={lead.status} />
          </div>
          <p className="text-sm text-muted-foreground mt-1">Lead Details</p>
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
                  <p className="text-sm font-medium">{lead.email || <span className="text-muted-foreground font-normal italic">Not provided</span>}</p>
                </div>
                <div className="space-y-1.5">
                  <span className="text-xs text-muted-foreground flex items-center gap-1.5"><Phone className="h-3.5 w-3.5" />Phone</span>
                  <p className="text-sm font-medium">{lead.phone || <span className="text-muted-foreground font-normal italic">Not provided</span>}</p>
                </div>
                <div className="space-y-1.5">
                  <span className="text-xs text-muted-foreground flex items-center gap-1.5"><DollarSign className="h-3.5 w-3.5" />Budget</span>
                  <p className="text-sm font-medium">{lead.budget ? `$${lead.budget.toLocaleString()}` : <span className="text-muted-foreground font-normal italic">Not specified</span>}</p>
                </div>
                <div className="space-y-1.5">
                  <span className="text-xs text-muted-foreground flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" />Preferred Location</span>
                  <p className="text-sm font-medium">{lead.preferredLocation || <span className="text-muted-foreground font-normal italic">Not specified</span>}</p>
                </div>
                <div className="space-y-1.5">
                  <span className="text-xs text-muted-foreground flex items-center gap-1.5"><Building2 className="h-3.5 w-3.5" />Property Type</span>
                  <p className="text-sm font-medium">{lead.propertyType || <span className="text-muted-foreground font-normal italic">Not specified</span>}</p>
                </div>
                <div className="space-y-1.5">
                  <span className="text-xs text-muted-foreground flex items-center gap-1.5"><Target className="h-3.5 w-3.5" />Source</span>
                  <p className="text-sm font-medium">{lead.source || <span className="text-muted-foreground font-normal italic">Not specified</span>}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border shadow-sm hover:shadow-md transition-shadow duration-300">
            <CardHeader className="pb-3"><CardTitle className="text-base flex items-center gap-2"><TrendingUp className="h-4 w-4 text-muted-foreground" />Lead Score & Probability</CardTitle></CardHeader>
            <CardContent>
              <div className="grid sm:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Lead Score</span>
                    <span className="text-lg font-semibold tabular-nums">{lead.leadScore ?? 0}</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-muted overflow-hidden">
                    <motion.div
                      className="h-full rounded-full bg-primary"
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min((lead.leadScore ?? 0) * 10, 100)}%` }}
                      transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" as const }}
                    />
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Buying Probability</span>
                    <span className="text-lg font-semibold tabular-nums">{lead.buyingProbability ?? 0}%</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-muted overflow-hidden">
                    <motion.div
                      className="h-full rounded-full bg-emerald-500"
                      initial={{ width: 0 }}
                      animate={{ width: `${lead.buyingProbability ?? 0}%` }}
                      transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" as const }}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border shadow-sm hover:shadow-md transition-shadow duration-300">
            <CardHeader className="pb-3 flex flex-row items-center justify-between flex-wrap gap-3">
              <CardTitle className="text-base flex items-center gap-2"><Activity className="h-4 w-4 text-muted-foreground" />Activity Timeline</CardTitle>
              <div className="flex items-center gap-2">
                <Textarea
                  placeholder="Add a note..."
                  className="min-h-[36px] h-9 w-44 text-sm"
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                />
                <Button size="sm" onClick={handleAddNote} disabled={!newNote.trim() || addActivityMutation.isPending}>
                  Add Note
                </Button>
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
        </div>

        <div className="space-y-6">
          <motion.div variants={itemVariants}>
            <Card className="border shadow-sm hover:shadow-md transition-shadow duration-300">
              <CardHeader className="pb-3"><CardTitle className="text-base flex items-center gap-2"><User className="h-4 w-4 text-muted-foreground" />Assigned Agent</CardTitle></CardHeader>
              <CardContent>
                <div className="flex items-center gap-3 mb-4">
                  <Avatar className="h-10 w-10 ring-2 ring-muted">
                    <AvatarFallback className="bg-primary/10 text-primary">{lead.assignedTo ? lead.assignedTo.name?.split(' ').map((n: string) => n[0]).join('').toUpperCase() : '?'}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold truncate">{lead.assignedTo?.name || 'Unassigned'}</p>
                    {lead.assignedTo?.email && <p className="text-xs text-muted-foreground truncate">{lead.assignedTo.email}</p>}
                  </div>
                </div>
                <Select
                  value={lead.ownerId || ''}
                  onValueChange={(v) => updateMutation.mutate({ ownerId: v || null })}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Change agent" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value=" ">Unassigned</SelectItem>
                    {users.map((u: any) => <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div variants={itemVariants}>
            <Card className="border shadow-sm hover:shadow-md transition-shadow duration-300">
              <CardHeader className="pb-3"><CardTitle className="text-base flex items-center gap-2"><ChevronRight className="h-4 w-4 text-muted-foreground" />Update Status</CardTitle></CardHeader>
              <CardContent>
                <Select
                  value={lead.status}
                  onValueChange={(v) => updateMutation.mutate({ status: v })}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {leadStatuses.map((s) => <SelectItem key={s} value={s}>{s.replace(/_/g, ' ')}</SelectItem>)}
                  </SelectContent>
                </Select>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div variants={itemVariants}>
            <Card className="border shadow-sm hover:shadow-md transition-shadow duration-300">
              <CardHeader className="pb-3"><CardTitle className="text-base flex items-center gap-2"><Clock className="h-4 w-4 text-muted-foreground" />Quick Info</CardTitle></CardHeader>
              <CardContent className="space-y-0">
                <div className="flex items-center justify-between py-2.5 text-sm">
                  <span className="text-muted-foreground">Created</span>
                  <span className="font-medium tabular-nums">{new Date(lead.createdAt).toLocaleDateString()}</span>
                </div>
                <Separator />
                <div className="flex items-center justify-between py-2.5 text-sm">
                  <span className="text-muted-foreground">Updated</span>
                  <span className="font-medium tabular-nums">{new Date(lead.updatedAt).toLocaleDateString()}</span>
                </div>
                <Separator />
                <div className="flex items-center justify-between py-2.5 text-sm">
                  <span className="text-muted-foreground">Tasks</span>
                  <span className="font-medium">{lead._count?.tasks || 0}</span>
                </div>
                <Separator />
                <div className="flex items-center justify-between py-2.5 text-sm">
                  <span className="text-muted-foreground">Activities</span>
                  <span className="font-medium">{lead._count?.activities || 0}</span>
                </div>
                {lead.customer && (
                  <>
                    <Separator />
                    <div className="flex items-center justify-between py-2.5 text-sm">
                      <span className="text-muted-foreground">Converted to</span>
                      <Button variant="link" className="h-auto p-0 text-sm font-medium" onClick={() => navigate(`/customers/${lead.customer.id}`)}>
                        {lead.customer.name}
                      </Button>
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
