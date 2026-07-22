import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { AppLayout } from '@/components/layout/AppLayout'
import { DashboardSkeleton } from '@/components/shared/PageSkeleton'

const Login = lazy(() => import('@/pages/Login').then(m => ({ default: m.Login })))
const Dashboard = lazy(() => import('@/pages/Dashboard').then(m => ({ default: m.Dashboard })))
const Leads = lazy(() => import('@/pages/Leads').then(m => ({ default: m.Leads })))
const LeadDetail = lazy(() => import('@/pages/LeadDetail').then(m => ({ default: m.LeadDetail })))
const Customers = lazy(() => import('@/pages/Customers').then(m => ({ default: m.Customers })))
const CustomerDetail = lazy(() => import('@/pages/CustomerDetail').then(m => ({ default: m.CustomerDetail })))
const Properties = lazy(() => import('@/pages/Properties').then(m => ({ default: m.Properties })))
const PropertyDetail = lazy(() => import('@/pages/PropertyDetail').then(m => ({ default: m.PropertyDetail })))
const Deals = lazy(() => import('@/pages/Deals').then(m => ({ default: m.Deals })))
const DealDetail = lazy(() => import('@/pages/DealDetail').then(m => ({ default: m.DealDetail })))
const SiteVisits = lazy(() => import('@/pages/SiteVisits').then(m => ({ default: m.SiteVisits })))
const Tasks = lazy(() => import('@/pages/Tasks').then(m => ({ default: m.Tasks })))
const Analytics = lazy(() => import('@/pages/Analytics').then(m => ({ default: m.Analytics })))
const AIAssistant = lazy(() => import('@/pages/AIAssistant').then(m => ({ default: m.AIAssistant })))
const Settings = lazy(() => import('@/pages/Settings').then(m => ({ default: m.Settings })))

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth()
  if (isLoading) return <div className="flex h-screen items-center justify-center text-sm text-muted-foreground animate-pulse">Loading...</div>
  if (!user) return <Navigate to="/login" replace />
  return <>{children}</>
}

function PageLoader() {
  return (
    <div className="p-4 lg:p-6">
      <DashboardSkeleton />
    </div>
  )
}

export default function App() {
  const { user, isLoading } = useAuth()

  if (isLoading) {
    return <div className="flex h-screen items-center justify-center text-sm text-muted-foreground animate-pulse">Loading...</div>
  }

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <Suspense fallback={<div className="flex h-screen items-center justify-center"><div className="h-8 w-8 animate-spin rounded-full border-4 border-primary/30 border-t-primary" /></div>}><Login /></Suspense>} />
      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Suspense fallback={<PageLoader />}><Dashboard /></Suspense>} />
        <Route path="leads" element={<Suspense fallback={<PageLoader />}><Leads /></Suspense>} />
        <Route path="leads/:id" element={<Suspense fallback={<PageLoader />}><LeadDetail /></Suspense>} />
        <Route path="customers" element={<Suspense fallback={<PageLoader />}><Customers /></Suspense>} />
        <Route path="customers/:id" element={<Suspense fallback={<PageLoader />}><CustomerDetail /></Suspense>} />
        <Route path="properties" element={<Suspense fallback={<PageLoader />}><Properties /></Suspense>} />
        <Route path="properties/:id" element={<Suspense fallback={<PageLoader />}><PropertyDetail /></Suspense>} />
        <Route path="deals" element={<Suspense fallback={<PageLoader />}><Deals /></Suspense>} />
        <Route path="deals/:id" element={<Suspense fallback={<PageLoader />}><DealDetail /></Suspense>} />
        <Route path="site-visits" element={<Suspense fallback={<PageLoader />}><SiteVisits /></Suspense>} />
        <Route path="tasks" element={<Suspense fallback={<PageLoader />}><Tasks /></Suspense>} />
        <Route path="analytics" element={<Suspense fallback={<PageLoader />}><Analytics /></Suspense>} />
        <Route path="ai" element={<Suspense fallback={<PageLoader />}><AIAssistant /></Suspense>} />
        <Route path="settings" element={<Suspense fallback={<PageLoader />}><Settings /></Suspense>} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
