import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { isSupabaseConfigured } from '@/lib/supabase'

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (!isSupabaseConfigured) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6 mesh-bg">
        <div className="card-premium card-glow max-w-md p-8 text-center">
          <h1 className="font-display text-xl font-bold">Configuration requise</h1>
          <p className="mt-3 text-sm text-muted">
            Ajoutez <code className="text-accent">VITE_SUPABASE_URL</code> et{' '}
            <code className="text-accent">VITE_SUPABASE_ANON_KEY</code> dans votre fichier{' '}
            <code>.env</code>.
          </p>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center mesh-bg">
      <div className="h-9 w-9 animate-spin rounded-full border-2 border-accent/30 border-t-accent" />
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/connexion" state={{ from: location }} replace />
  }

  return <>{children}</>
}
