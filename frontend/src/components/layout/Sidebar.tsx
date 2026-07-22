import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Tooltip, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip'
import { useAuth } from '@/contexts/AuthContext'
import {
  LayoutDashboard,
  Users,
  Building2,
  Briefcase,
  Handshake,
  CalendarCheck,
  CheckSquare,
  BarChart3,
  Bot,
  Settings,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
  { icon: Users, label: 'Leads', path: '/leads' },
  { icon: Building2, label: 'Properties', path: '/properties' },
  { icon: Briefcase, label: 'Customers', path: '/customers' },
  { icon: Handshake, label: 'Deals', path: '/deals' },
  { icon: CalendarCheck, label: 'Site Visits', path: '/site-visits' },
  { icon: CheckSquare, label: 'Tasks', path: '/tasks' },
  { icon: BarChart3, label: 'Analytics', path: '/analytics' },
  { icon: Bot, label: 'AI Assistant', path: '/ai' },
  { icon: Settings, label: 'Settings', path: '/settings' },
]

const mainNavItems = navItems.filter((item) => item.path !== '/settings')
const settingsItem = navItems.find((item) => item.path === '/settings')!

function SidebarNavItem({
  item,
  collapsed,
}: {
  item: (typeof navItems)[0]
  collapsed: boolean
}) {
  const link = (
    <NavLink
      to={item.path}
      end={item.path === '/'}
      className={({ isActive }) =>
        cn(
          'group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200',
          isActive
            ? 'bg-sidebar-accent/80 text-sidebar-accent-foreground'
            : 'text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
          collapsed && 'justify-center px-2'
        )
      }
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <motion.div
              layoutId="activeIndicator"
              className="absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-full bg-sidebar-primary"
            />
          )}
          <item.icon
            className={cn(
              'h-5 w-5 shrink-0 transition-colors duration-200',
              isActive
                ? 'text-sidebar-primary'
                : 'group-hover:text-sidebar-primary'
            )}
          />
          <AnimatePresence>
            {!collapsed && (
              <motion.span
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.15, ease: "easeOut" as const }}
              >
                {item.label}
              </motion.span>
            )}
          </AnimatePresence>
        </>
      )}
    </NavLink>
  )

  if (collapsed) {
    return (
      <Tooltip key={item.path}>
        <TooltipTrigger asChild>{link}</TooltipTrigger>
        <TooltipContent side="right" sideOffset={10}>
          {item.label}
        </TooltipContent>
      </Tooltip>
    )
  }

  return link
}

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const { organization } = useAuth()

  return (
    <motion.aside
      animate={{ width: collapsed ? 64 : 256 }}
      transition={{ duration: 0.3, ease: "easeInOut" as const }}
      className="relative flex flex-col border-r border-sidebar-border bg-sidebar-background text-sidebar-foreground overflow-hidden shrink-0"
    >
      {/* Logo / Brand */}
      <div className="flex h-14 items-center border-b border-sidebar-border px-4">
        {collapsed ? (
          <div className="flex w-full justify-center">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground shadow-sm">
              <Building2 className="h-4 w-4" />
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground shadow-sm">
              <Building2 className="h-4 w-4" />
            </div>
            <div className="flex flex-col overflow-hidden">
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-sm font-semibold truncate leading-tight"
              >
                {organization?.name || 'RealEstateCRM'}
              </motion.span>
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-[10px] text-sidebar-foreground/50 leading-tight"
              >
                Platform
              </motion.span>
            </div>
          </div>
        )}
      </div>

      {/* Collapse Toggle */}
      <Button
        variant="ghost"
        size="icon"
        className={cn(
          'absolute -right-3 top-3.5 z-20 h-6 w-6 rounded-full border border-sidebar-border bg-sidebar-background shadow-sm hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-all',
          collapsed && 'right-3'
        )}
        onClick={() => setCollapsed(!collapsed)}
      >
        {collapsed ? (
          <ChevronRight className="h-3 w-3" />
        ) : (
          <ChevronLeft className="h-3 w-3" />
        )}
      </Button>

      {/* Navigation */}
      <ScrollArea className="flex-1 py-3">
        <nav className="flex flex-col gap-0.5 px-2">
          {mainNavItems.map((item) => (
            <SidebarNavItem
              key={item.path}
              item={item}
              collapsed={collapsed}
            />
          ))}
        </nav>

        {collapsed ? (
          <div className="mx-auto my-2 h-px w-8 bg-sidebar-border" />
        ) : (
          <div className="px-2 py-1.5">
            <Separator />
          </div>
        )}

        <nav className="flex flex-col gap-0.5 px-2">
          <SidebarNavItem
            key={settingsItem.path}
            item={settingsItem}
            collapsed={collapsed}
          />
        </nav>
      </ScrollArea>
    </motion.aside>
  )
}
