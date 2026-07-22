import { motion } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  Bot,
  Sparkles,
  TrendingUp,
  Star,
  Bell,
  Building2,
  LineChart,
  Send,
  Zap,
  BrainCircuit,
  Target,
  MessageSquareMore,
  ChevronRight,
} from 'lucide-react'

const features = [
  {
    icon: BrainCircuit,
    title: 'AI Lead Scoring',
    description: 'Automatically score and prioritize leads based on engagement, fit, and buying intent.',
    color: 'text-violet-500',
    bg: 'bg-violet-500/10',
    gradient: 'from-violet-500/20 to-violet-500/5',
  },
  {
    icon: Star,
    title: 'Smart Recommendations',
    description: 'Get intelligent property recommendations matched to each lead&apos;s preferences.',
    color: 'text-amber-500',
    bg: 'bg-amber-500/10',
    gradient: 'from-amber-500/20 to-amber-500/5',
  },
  {
    icon: Bell,
    title: 'Follow-up Automation',
    description: 'Automate personalized follow-up sequences at the perfect time to close deals faster.',
    color: 'text-emerald-500',
    bg: 'bg-emerald-500/10',
    gradient: 'from-emerald-500/20 to-emerald-500/5',
  },
  {
    icon: Building2,
    title: 'Property Matching',
    description: 'Match buyers with ideal properties using natural language descriptions and preferences.',
    color: 'text-blue-500',
    bg: 'bg-blue-500/10',
    gradient: 'from-blue-500/20 to-blue-500/5',
  },
  {
    icon: LineChart,
    title: 'Sales Insights',
    description: 'Uncover trends, predict conversion rates, and get actionable insights from your data.',
    color: 'text-rose-500',
    bg: 'bg-rose-500/10',
    gradient: 'from-rose-500/20 to-rose-500/5',
  },
]

const chatMessages = [
  { role: 'bot', text: 'Hello! I\'m your AI sales assistant. How can I help you today?' },
  { role: 'user', text: 'Show me hot leads ready to close this week' },
  { role: 'bot', text: 'I found 3 high-intent leads. Priya Sharma (Score: 94) is actively comparing properties. Want me to schedule a follow-up?' },
]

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

export function AIAssistant() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" as const }}
      className="space-y-6"
    >
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">AI Assistant</h1>
        <p className="text-sm text-muted-foreground mt-1">AI-powered sales automation</p>
      </div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid gap-6 lg:grid-cols-5"
      >
        <motion.div variants={itemVariants} className="lg:col-span-3 space-y-6">
          <Card className="border-border/50 shadow-sm overflow-hidden relative">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/5 pointer-events-none" />
            <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl pointer-events-none" />

            <CardContent className="p-8 text-center relative">
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.6, ease: "easeOut" as const }}
                className="space-y-4"
              >
                <div className="relative inline-flex">
                  <div className="h-20 w-20 rounded-2xl bg-gradient-to-br from-primary/20 via-primary/10 to-primary/5 border border-primary/10 flex items-center justify-center mx-auto">
                    <Bot className="h-10 w-10 text-primary" />
                  </div>
                  <motion.div
                    animate={{
                      scale: [1, 1.3, 1],
                      opacity: [0.4, 0, 0.4],
                    }}
                    transition={{
                      duration: 2.5,
                      repeat: Infinity,
                      ease: "easeInOut" as const,
                    }}
                    className="absolute -inset-2 rounded-2xl border border-primary/20"
                  />
                </div>

                <div className="space-y-2">
                  <Badge variant="secondary" className="gap-1 px-3 py-1 text-xs font-normal border-none bg-primary/10 text-primary">
                    <Sparkles className="h-3 w-3" />
                    Coming in Phase 3
                  </Badge>
                  <CardTitle className="text-xl">AI-Powered Sales Assistant</CardTitle>
                  <p className="text-sm text-muted-foreground max-w-md mx-auto leading-relaxed">
                    Supercharge your real estate sales with intelligent automation. Score leads, match properties,
                    and close deals faster with the power of AI.
                  </p>
                </div>

                <div className="flex items-center justify-center gap-3 pt-2">
                  <Button className="gap-2 shadow-sm">
                    <Bell className="h-4 w-4" />
                    Notify Me
                  </Button>
                  <Button variant="outline" className="gap-2">
                    <MessageSquareMore className="h-4 w-4" />
                    Learn More
                  </Button>
                </div>
              </motion.div>
            </CardContent>
          </Card>

          <motion.div variants={itemVariants}>
            <Card className="border-border/50 shadow-sm">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <MessageSquareMore className="h-5 w-5 text-primary" />
                  <CardTitle className="text-base font-semibold">AI Assistant Preview</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="rounded-xl border border-border/40 bg-muted/20 p-4 space-y-3">
                  {chatMessages.map((msg, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, x: msg.role === 'bot' ? -12 : 12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.3 + idx * 0.25, duration: 0.3 }}
                      className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
                    >
                      {msg.role === 'bot' ? (
                        <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                          <Bot className="h-4 w-4 text-primary" />
                        </div>
                      ) : (
                        <Avatar className="h-8 w-8 shrink-0 mt-0.5 border border-border/40">
                          <AvatarFallback className="text-[10px] font-medium bg-muted text-muted-foreground">ME</AvatarFallback>
                        </Avatar>
                      )}
                      <div
                        className={`rounded-xl px-3.5 py-2.5 text-sm leading-relaxed max-w-[85%] ${
                          msg.role === 'bot'
                            ? 'bg-muted/60 text-foreground/90 border border-border/30'
                            : 'bg-primary text-primary-foreground'
                        }`}
                      >
                        {msg.text}
                      </div>
                    </motion.div>
                  ))}
                  <div className="flex items-center gap-2 pt-1">
                    <div className="flex-1 h-9 rounded-lg bg-muted/50 border border-border/30 flex items-center px-3">
                      <span className="text-xs text-muted-foreground">Ask the AI assistant anything...</span>
                    </div>
                    <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Send className="h-4 w-4 text-primary/50" />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>

        <motion.div variants={itemVariants} className="lg:col-span-2 space-y-4">
          <div className="flex items-center gap-2 mb-1">
            <Zap className="h-4 w-4 text-amber-500" />
            <h3 className="text-sm font-semibold">Available Features</h3>
          </div>
          {features.map((feature, idx) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 + idx * 0.1, duration: 0.3 }}
            >
              <Card className="border-border/50 shadow-sm hover:shadow-md transition-all duration-200 hover:border-border/80 group cursor-pointer overflow-hidden">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className={`h-10 w-10 rounded-lg ${feature.bg} flex items-center justify-center shrink-0 transition-all duration-200 group-hover:scale-110 group-hover:shadow-sm`}>
                      <feature.icon className={`h-5 w-5 ${feature.color}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="text-sm font-semibold">{feature.title}</p>
                        <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/40 group-hover:text-muted-foreground/70 transition-colors" />
                      </div>
                      <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{feature.description}</p>
                    </div>
                  </div>
                  <div className={`mt-3 h-1 w-full rounded-full bg-gradient-to-r ${feature.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />
                </CardContent>
              </Card>
            </motion.div>
          ))}

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.3 }}
          >
            <Card className="border-border/50 shadow-sm bg-gradient-to-br from-primary/5 via-transparent to-primary/5">
              <CardContent className="p-4 text-center space-y-2">
                <div className="flex items-center justify-center gap-1.5">
                  <Target className="h-4 w-4 text-primary" />
                  <span className="text-xs font-semibold">Phase 3 Release</span>
                </div>
                <p className="text-[11px] text-muted-foreground">
                  All AI features will be available in the upcoming Phase 3 update. Stay tuned!
                </p>
                <Button size="sm" className="gap-1.5 w-full h-8 text-xs shadow-sm">
                  <Bell className="h-3.5 w-3.5" />
                  Get Early Access
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>
      </motion.div>
    </motion.div>
  )
}
