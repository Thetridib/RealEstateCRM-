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
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import {
  Plus, CheckCircle2, Circle, Clock, CalendarDays, List,
  User, AlertCircle, MoreHorizontal, Edit, Trash2, Flag,
  CalendarCheck2, ArrowUp, Sparkles,
} from 'lucide-react'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { cn } from '@/lib/utils'

const taskPriorities = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'] as const
const taskStatuses = ['PENDING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'] as const

const priorityColors: Record<string, string> = {
  URGENT: 'bg-red-500/10 text-red-600 dark:bg-red-500/20 dark:text-red-400',
  HIGH: 'bg-orange-500/10 text-orange-600 dark:bg-orange-500/20 dark:text-orange-400',
  MEDIUM: 'bg-amber-500/10 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400',
  LOW: 'bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400',
}

const priorityDot: Record<string, string> = {
  URGENT: 'bg-red-500',
  HIGH: 'bg-orange-500',
  MEDIUM: 'bg-amber-500',
  LOW: 'bg-emerald-500',
}

const defaultForm = { title: '', description: '', priority: 'MEDIUM', status: 'PENDING', dueDate: '', assigneeId: '', leadId: '' }

const pageTransition = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.3, ease: "easeOut" as const },
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05 },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0 },
}

export function Tasks() {
  const queryClient = useQueryClient()
  const [view, setView] = useState<'list' | 'calendar'>('list')
  const [statusFilter, setStatusFilter] = useState('')
  const [priorityFilter, setPriorityFilter] = useState('')
  const [quickStatusFilter, setQuickStatusFilter] = useState<string>('')
  const [createOpen, setCreateOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [selectedTask, setSelectedTask] = useState<any>(null)
  const [form, setForm] = useState(defaultForm)

  const params = new URLSearchParams()
  if (statusFilter) params.set('status', statusFilter)
  if (priorityFilter) params.set('priority', priorityFilter)

  const { data, isLoading } = useQuery({
    queryKey: ['tasks', params.toString()],
    queryFn: () => api.tasks.list(params.toString()),
  })

  const { data: usersData } = useQuery({ queryKey: ['users'], queryFn: () => api.users.list() })
  const { data: leadsData } = useQuery({ queryKey: ['leads-all'], queryFn: () => api.leads.list('limit=200') })

  const users = usersData?.users || []
  const leads = leadsData?.leads || []

  const createMutation = useMutation({
    mutationFn: (body: any) => api.tasks.create(body),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['tasks'] }); setCreateOpen(false); setForm(defaultForm) },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, body }: { id: string; body: any }) => api.tasks.update(id, body),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['tasks'] }); setEditOpen(false); setSelectedTask(null) },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.tasks.delete(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['tasks'] }); setDeleteOpen(false); setSelectedTask(null) },
  })

  const tasks = (data?.tasks || []).filter((t: any) => {
    if (!quickStatusFilter) return true
    return t.status === quickStatusFilter
  })

  const openEdit = (task: any) => {
    setSelectedTask(task)
    setForm({
      title: task.title || '',
      description: task.description || '',
      priority: task.priority || 'MEDIUM',
      status: task.status || 'PENDING',
      dueDate: task.dueDate ? new Date(task.dueDate).toISOString().slice(0, 16) : '',
      assigneeId: task.assigneeId || '',
      leadId: task.leadId || '',
    })
    setEditOpen(true)
  }

  const quickStatusUpdate = (id: string, status: string) => {
    updateMutation.mutate({ id, body: { status } })
  }

  const getMonthTasks = () => {
    const now = new Date()
    return tasks.filter((t: any) => {
      if (!t.dueDate) return false
      const d = new Date(t.dueDate)
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
    })
  }

  const calendarDays = Array.from({ length: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate() }, (_, i) => i + 1)

  const getTasksForDay = (day: number) => {
    return getMonthTasks().filter((t: any) => new Date(t.dueDate).getDate() === day)
  }

  const columns = [
    {
      key: 'status',
      header: '',
      className: 'w-10',
      render: (task: any) => {
        const isCompleted = task.status === 'COMPLETED'
        return (
          <button
            onClick={(e) => { e.stopPropagation(); quickStatusUpdate(task.id, isCompleted ? 'PENDING' : 'COMPLETED') }}
            className="group relative flex items-center justify-center"
          >
            <div className={cn(
              'h-6 w-6 rounded-full flex items-center justify-center transition-all duration-200',
              isCompleted
                ? 'bg-emerald-500/15 text-emerald-500'
                : 'bg-muted/50 text-muted-foreground/30 group-hover:text-muted-foreground/60 group-hover:bg-muted'
            )}>
              {isCompleted ? (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                >
                  <CheckCircle2 className="h-4 w-4" />
                </motion.div>
              ) : (
                <Circle className="h-4 w-4" />
              )}
            </div>
          </button>
        )
      },
    },
    {
      key: 'title',
      header: 'Task',
      render: (task: any) => {
        const isCompleted = task.status === 'COMPLETED'
        const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && !isCompleted
        return (
          <div className="flex items-start gap-2.5">
            {!isCompleted && (
              <span className={cn('h-2 w-2 rounded-full mt-1.5 shrink-0', priorityDot[task.priority] || 'bg-muted-foreground')} />
            )}
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className={cn('text-sm font-medium leading-tight', isCompleted && 'line-through text-muted-foreground')}>
                  {task.title}
                </p>
                {isOverdue && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex items-center gap-1 rounded-full bg-destructive/10 px-1.5 py-0.5"
                  >
                    <AlertCircle className="h-3 w-3 text-destructive" />
                    <span className="text-[10px] font-medium text-destructive">Overdue</span>
                  </motion.div>
                )}
              </div>
              {task.description && (
                <p className="text-xs text-muted-foreground mt-0.5 truncate max-w-xs">{task.description}</p>
              )}
            </div>
          </div>
        )
      },
    },
    {
      key: 'priority',
      header: 'Priority',
      render: (task: any) => (
        <Badge variant="secondary" className={cn(priorityColors[task.priority] || '', 'border-none text-xs font-medium gap-1 px-2.5 py-0.5')}>
          <Flag className="h-3 w-3" />{task.priority}
        </Badge>
      ),
    },
    {
      key: 'dueDate',
      header: 'Due Date',
      render: (task: any) => {
        if (!task.dueDate) return <span className="text-sm text-muted-foreground/50">—</span>
        const isOverdue = new Date(task.dueDate) < new Date() && task.status !== 'COMPLETED'
        return (
          <div className="flex items-center gap-2 text-sm">
            <div className={cn(
              'h-7 w-7 rounded-md flex items-center justify-center shrink-0',
              isOverdue ? 'bg-destructive/10' : 'bg-muted'
            )}>
              <Clock className={cn('h-3.5 w-3.5', isOverdue ? 'text-destructive' : 'text-muted-foreground')} />
            </div>
            <span className={cn('tabular-nums', isOverdue ? 'text-destructive font-semibold' : '')}>
              {new Date(task.dueDate).toLocaleDateString()}
            </span>
          </div>
        )
      },
    },
    {
      key: 'assignee',
      header: 'Assignee',
      render: (task: any) => (
        <span className="text-sm text-muted-foreground">{task.assignee?.name || 'Unassigned'}</span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (task: any) => <StatusBadge status={task.status} />,
    },
    {
      key: 'actions',
      header: '',
      className: 'w-[60px]',
      render: (task: any) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
            <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-muted">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuItem onClick={() => openEdit(task)} className="gap-2">
              <Edit className="h-4 w-4" /> Edit
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            {taskStatuses.filter(s => s !== task.status).map(s => (
              <DropdownMenuItem key={s} onClick={() => quickStatusUpdate(task.id, s)} className="gap-2">
                <CheckCircle2 className="h-4 w-4" /> Mark {s.replace(/_/g, ' ')}
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-destructive gap-2 focus:text-destructive" onClick={() => { setSelectedTask(task); setDeleteOpen(true) }}>
              <Trash2 className="h-4 w-4" /> Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ]

  return (
    <motion.div {...pageTransition} className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Tasks</h1>
          <p className="text-sm text-muted-foreground mt-1">Track and manage tasks</p>
        </div>
        <Button className="gap-2 shadow-sm" onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" /> Add Task
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex flex-wrap gap-3 items-center">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-muted">
            {[
              { value: '', label: 'All' },
              { value: 'PENDING', label: 'Pending' },
              { value: 'IN_PROGRESS', label: 'In Progress' },
              { value: 'COMPLETED', label: 'Completed' },
            ].map((f) => (
              <button
                key={f.value}
                onClick={() => setQuickStatusFilter(f.value)}
                className={cn(
                  'px-3 py-1.5 text-xs font-medium rounded-md transition-all duration-200 whitespace-nowrap',
                  quickStatusFilter === f.value
                    ? 'bg-background text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
          <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v)}>
            <SelectTrigger className="w-[140px] h-9"><SelectValue placeholder="All Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value=" ">All Status</SelectItem>
              {taskStatuses.map((s) => <SelectItem key={s} value={s}>{s.replace(/_/g, ' ')}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={priorityFilter} onValueChange={(v) => setPriorityFilter(v)}>
            <SelectTrigger className="w-[140px] h-9"><SelectValue placeholder="All Priority" /></SelectTrigger>
            <SelectContent>
              <SelectItem value=" ">All Priority</SelectItem>
              {taskPriorities.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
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
          <TableSkeleton rows={6} columns={6} />
        ) : (
          <DataTable
            columns={columns}
            data={tasks}
            isLoading={false}
            emptyMessage=""
          />
        )
      ) : (
        <div />
      )}

      {view === 'list' && !isLoading && tasks.length === 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center justify-center py-16 text-center"
        >
          <div className="h-16 w-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
            <CalendarCheck2 className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold text-foreground mb-1">No tasks found</h3>
          <p className="text-sm text-muted-foreground mb-6 max-w-sm">
            {quickStatusFilter
              ? `No tasks with "${quickStatusFilter.replace(/_/g, ' ')}" status.`
              : 'Get started by creating your first task.'}
          </p>
          <Button className="gap-2" onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" /> Add Task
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
                  <CalendarCheck2 className="h-3 w-3" />
                  {getMonthTasks().length} task{getMonthTasks().length !== 1 ? 's' : ''}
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
                  const dayTasks = getTasksForDay(day)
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
                        {dayTasks.length > 3 && (
                          <span className="text-[10px] font-medium text-muted-foreground bg-muted/50 px-1.5 py-0.5 rounded-full">
                            +{dayTasks.length - 3}
                          </span>
                        )}
                      </div>
                      <div className="space-y-1">
                        {dayTasks.slice(0, 3).map((t: any) => {
                          const isOverdue = t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'COMPLETED'
                          return (
                            <div
                              key={t.id}
                              className="flex items-center gap-1.5 group cursor-pointer rounded px-1.5 py-1 transition-colors hover:bg-muted/50"
                            >
                              <span className={cn(
                                'h-1.5 w-1.5 rounded-full shrink-0',
                                t.status === 'COMPLETED' ? 'bg-emerald-500' : priorityDot[t.priority] || 'bg-muted-foreground'
                              )} />
                              <span className={cn(
                                'text-[10px] leading-tight truncate',
                                t.status === 'COMPLETED' && 'line-through text-muted-foreground',
                                isOverdue && 'text-destructive font-medium'
                              )}>
                                {t.title}
                              </span>
                            </div>
                          )
                        })}
                        {dayTasks.length === 0 && (
                          <div className="h-[52px]" />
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
              <CalendarCheck2 className="h-5 w-5 text-primary" /> Create Task
            </DialogTitle>
            <DialogDescription>Add a new task to track</DialogDescription>
          </DialogHeader>
          <Separator />
          <div className="grid gap-5 py-2">
            <div className="space-y-2">
              <Label className="text-xs font-medium">Title *</Label>
              <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Enter task title..." className="h-9" />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium">Description</Label>
              <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Add a description..." className="min-h-[80px] resize-none" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-xs font-medium">Priority</Label>
                <Select value={form.priority} onValueChange={(v) => setForm({ ...form, priority: v })}>
                  <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {taskPriorities.map((p) => (
                      <SelectItem key={p} value={p}>
                        <div className="flex items-center gap-2">
                          <span className={cn('h-2 w-2 rounded-full', priorityDot[p])} />
                          {p}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-medium">Status</Label>
                <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                  <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                  <SelectContent>{taskStatuses.map((s) => <SelectItem key={s} value={s}>{s.replace(/_/g, ' ')}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-xs font-medium">Due Date</Label>
                <Input type="datetime-local" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} className="h-9" />
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-medium">Assign To</Label>
                <Select value={form.assigneeId} onValueChange={(v) => setForm({ ...form, assigneeId: v })}>
                  <SelectTrigger className="h-9"><SelectValue placeholder="Select user" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value=" ">Unassigned</SelectItem>
                    {users.map((u: any) => <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium">Linked Lead</Label>
              <Select value={form.leadId} onValueChange={(v) => setForm({ ...form, leadId: v })}>
                <SelectTrigger className="h-9"><SelectValue placeholder="Link to lead (optional)" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value=" ">No lead</SelectItem>
                  {leads.map((l: any) => <SelectItem key={l.id} value={l.id}>{l.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <Separator />
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button onClick={() => createMutation.mutate(form)} disabled={!form.title || createMutation.isPending} className="gap-1.5">
              {createMutation.isPending ? (
                <><div className="h-4 w-4 animate-spin rounded-full border-2 border-background border-t-transparent" /> Creating...</>
              ) : (
                'Create'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Edit className="h-5 w-5 text-primary" /> Edit Task
            </DialogTitle>
            <DialogDescription>Update task details</DialogDescription>
          </DialogHeader>
          <Separator />
          <div className="grid gap-5 py-2">
            <div className="space-y-2">
              <Label className="text-xs font-medium">Title *</Label>
              <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="h-9" />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium">Description</Label>
              <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="min-h-[80px] resize-none" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-xs font-medium">Priority</Label>
                <Select value={form.priority} onValueChange={(v) => setForm({ ...form, priority: v })}>
                  <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {taskPriorities.map((p) => (
                      <SelectItem key={p} value={p}>
                        <div className="flex items-center gap-2">
                          <span className={cn('h-2 w-2 rounded-full', priorityDot[p])} />
                          {p}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-medium">Status</Label>
                <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                  <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                  <SelectContent>{taskStatuses.map((s) => <SelectItem key={s} value={s}>{s.replace(/_/g, ' ')}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-xs font-medium">Due Date</Label>
                <Input type="datetime-local" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} className="h-9" />
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-medium">Assign To</Label>
                <Select value={form.assigneeId} onValueChange={(v) => setForm({ ...form, assigneeId: v })}>
                  <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value=" ">Unassigned</SelectItem>
                    {users.map((u: any) => <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium">Linked Lead</Label>
              <Select value={form.leadId} onValueChange={(v) => setForm({ ...form, leadId: v })}>
                <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value=" ">No lead</SelectItem>
                  {leads.map((l: any) => <SelectItem key={l.id} value={l.id}>{l.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <Separator />
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button onClick={() => selectedTask && updateMutation.mutate({ id: selectedTask.id, body: form })} disabled={!form.title || updateMutation.isPending} className="gap-1.5">
              {updateMutation.isPending ? (
                <><div className="h-4 w-4 animate-spin rounded-full border-2 border-background border-t-transparent" /> Saving...</>
              ) : (
                'Save'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete Task"
        description={`Are you sure you want to delete "${selectedTask?.title}"? This action cannot be undone.`}
        onConfirm={() => selectedTask && deleteMutation.mutate(selectedTask.id)}
        loading={deleteMutation.isPending}
      />
    </motion.div>
  )
}
