import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { FileQuestion, Home } from 'lucide-react'

export function NotFound() {
  const navigate = useNavigate()
  return (
    <div className="flex flex-col items-center justify-center py-24 px-4 animate-fade-in">
      <div className="h-24 w-24 rounded-2xl bg-muted flex items-center justify-center mb-6 ring-1 ring-border/50">
        <FileQuestion className="h-12 w-12 text-muted-foreground/40" />
      </div>
      <h1 className="text-6xl font-bold mb-2 tracking-tight">404</h1>
      <p className="text-lg text-muted-foreground mb-1">Page not found</p>
      <p className="text-sm text-muted-foreground mb-8 max-w-sm text-center">The page you are looking for does not exist or has been moved.</p>
      <Button onClick={() => navigate('/')}>
        <Home className="h-4 w-4 mr-2" /> Back to Dashboard
      </Button>
    </div>
  )
}
