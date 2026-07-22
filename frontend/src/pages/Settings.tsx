import { motion } from 'framer-motion'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { useAuth } from '@/contexts/AuthContext'
import { useTheme } from '@/contexts/ThemeContext'
import {
  Building2,
  User,
  Mail,
  Shield,
  Moon,
  Sun,
  Bell,
  MailCheck,
  MessageSquare,
  Users,
  Crown,
  Pencil,
  CheckCircle2,
  Settings2,
} from 'lucide-react'

function getInitials(name?: string | null) {
  if (!name) return '??'
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: "easeOut" as const },
  },
}

export function Settings() {
  const { user, organization } = useAuth()
  const { theme, toggle } = useTheme()

  const completedFields = [
    !!organization?.name,
    !!user?.name,
    !!user?.email,
    !!user?.role,
  ]
  const completionPercent = Math.round((completedFields.filter(Boolean).length / completedFields.length) * 100)

  const notificationSettings = [
    { icon: MailCheck, label: 'Email Notifications', description: 'Receive email updates about leads and deals' },
    { icon: MessageSquare, label: 'In-App Notifications', description: 'Show notifications within the application' },
    { icon: Bell, label: 'Daily Digest', description: 'Get a daily summary of all activities' },
  ]

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" as const }}
      className="space-y-6 max-w-2xl"
    >
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground mt-1">Manage your workspace and preferences</p>
      </div>

      <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-6">
        <motion.div variants={itemVariants}>
          <Card className="border-border/50 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden">
            <div className="h-1 bg-gradient-to-r from-primary/60 via-primary to-primary/60" />
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  <Building2 className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-base font-semibold">Organization</CardTitle>
                  <CardDescription>Your workspace details</CardDescription>
                </div>
                <Badge variant="secondary" className="ml-auto text-xs font-normal gap-1">
                  <Crown className="h-3 w-3 text-amber-500" />
                  Free
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 border border-border/50 flex items-center justify-center shrink-0">
                  <Building2 className="h-8 w-8 text-primary/70" />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium">{organization?.name || 'Unnamed Organization'}</p>
                  <p className="text-xs text-muted-foreground">Organization logo</p>
                </div>
                <Button variant="outline" size="sm" className="ml-auto gap-1.5 text-xs h-8">
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </Button>
              </div>
              <Separator className="bg-border/30" />
              <div className="space-y-2">
                <Label className="text-xs font-medium text-muted-foreground">Organization Name</Label>
                <Input value={organization?.name || ''} readOnly className="bg-muted/30 border-border/40 text-sm" />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card className="border-border/50 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden">
            <div className="h-1 bg-gradient-to-r from-blue-500/60 via-blue-500 to-blue-500/60" />
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-xl bg-blue-500/10 flex items-center justify-center shrink-0">
                  <User className="h-6 w-6 text-blue-500" />
                </div>
                <div>
                  <CardTitle className="text-base font-semibold">Profile</CardTitle>
                  <CardDescription>Your personal information</CardDescription>
                </div>
                <div className="ml-auto flex items-center gap-2">
                  <div className="hidden sm:flex items-center gap-1.5">
                    <Progress value={completionPercent} className="h-1.5 w-16" />
                    <span className="text-[10px] font-medium text-muted-foreground">{completionPercent}%</span>
                  </div>
                  <Button variant="outline" size="sm" className="gap-1.5 text-xs h-8">
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="flex items-center gap-5">
                <div className="relative">
                  <Avatar className="h-20 w-20 border-2 border-border/50 shadow-sm">
                    <AvatarFallback className="text-lg font-semibold bg-gradient-to-br from-primary/20 to-primary/10 text-primary">
                      {getInitials(user?.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="absolute -bottom-1 -right-1 h-6 w-6 rounded-full bg-primary border-2 border-background flex items-center justify-center">
                    <CheckCircle2 className="h-3.5 w-3.5 text-primary-foreground" />
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-base font-semibold">{user?.name || 'Unnamed User'}</p>
                  <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                    <Shield className="h-3 w-3" />
                    {user?.role || 'No role assigned'}
                  </p>
                </div>
              </div>
              <Separator className="bg-border/30" />
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                    <User className="h-3.5 w-3.5" />
                    Full Name
                  </Label>
                  <Input value={user?.name || ''} readOnly className="bg-muted/30 border-border/40 text-sm" />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5" />
                    Email Address
                  </Label>
                  <Input value={user?.email || ''} readOnly className="bg-muted/30 border-border/40 text-sm" />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                    <Shield className="h-3.5 w-3.5" />
                    Role
                  </Label>
                  <Input value={user?.role || ''} readOnly className="bg-muted/30 border-border/40 text-sm" />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                    <Building2 className="h-3.5 w-3.5" />
                    Organization
                  </Label>
                  <Input value={organization?.name || ''} readOnly className="bg-muted/30 border-border/40 text-sm" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card className="border-border/50 shadow-sm hover:shadow-md transition-all duration-200">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-xl bg-purple-500/10 flex items-center justify-center shrink-0">
                  <Settings2 className="h-6 w-6 text-purple-500" />
                </div>
                <div>
                  <CardTitle className="text-base font-semibold">Preferences</CardTitle>
                  <CardDescription>Appearance and general settings</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-amber-500/10 flex items-center justify-center">
                    {theme === 'dark' ? <Moon className="h-5 w-5 text-amber-500" /> : <Sun className="h-5 w-5 text-amber-500" />}
                  </div>
                  <div>
                    <p className="text-sm font-medium">Dark Mode</p>
                    <p className="text-xs text-muted-foreground">Toggle between light and dark themes</p>
                  </div>
                </div>
                <Switch checked={theme === 'dark'} onCheckedChange={toggle} />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card className="border-border/50 shadow-sm hover:shadow-md transition-all duration-200">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-xl bg-emerald-500/10 flex items-center justify-center shrink-0">
                  <Bell className="h-6 w-6 text-emerald-500" />
                </div>
                <div>
                  <CardTitle className="text-base font-semibold">Notifications</CardTitle>
                  <CardDescription>Manage your notification preferences</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              {notificationSettings.map((item, idx) => (
                <div key={item.label}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-lg bg-muted/50 flex items-center justify-center">
                        <item.icon className="h-4.5 w-4.5 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">{item.label}</p>
                        <p className="text-xs text-muted-foreground">{item.description}</p>
                      </div>
                    </div>
                    <Switch defaultChecked={idx < 2} />
                  </div>
                  {idx < notificationSettings.length - 1 && <Separator className="mt-4 bg-border/20" />}
                </div>
              ))}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card className="border-border/50 shadow-sm hover:shadow-md transition-all duration-200">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-xl bg-rose-500/10 flex items-center justify-center shrink-0">
                  <Users className="h-6 w-6 text-rose-500" />
                </div>
                <div>
                  <CardTitle className="text-base font-semibold">Team Members</CardTitle>
                  <CardDescription>People in your organization</CardDescription>
                </div>
                <Button variant="outline" size="sm" className="ml-auto gap-1.5 text-xs h-8">
                  <Users className="h-3.5 w-3.5" />
                  Invite
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 border border-border/30">
                <Avatar className="h-10 w-10 border border-border/40">
                  <AvatarFallback className="text-xs font-medium bg-primary/10 text-primary">
                    {getInitials(user?.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">{user?.name || 'You'}</p>
                  <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                </div>
                <Badge variant="secondary" className="text-[10px] font-normal px-2 py-0.5 border-none bg-primary/10 text-primary">
                  You
                </Badge>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </motion.div>
  )
}
