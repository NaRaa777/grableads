import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase, hasAuthParamsInUrl } from '@/lib/supabase'

/**
 * Redirige vers /app quand une session est établie via magic link
 * (y compris si l'utilisateur atterrit sur / avec des tokens dans l'URL).
 */
export function AuthRedirectHandler() {
  const navigate = useNavigate()

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (!session) return
        if (event !== 'SIGNED_IN' && event !== 'INITIAL_SESSION') return

        const onApp = window.location.pathname.startsWith('/app')
        const hasTokens = hasAuthParamsInUrl()

        if (!onApp && (hasTokens || event === 'SIGNED_IN')) {
          navigate('/app', { replace: true })
        }
      },
    )

    return () => subscription.unsubscribe()
  }, [navigate])

  return null
}
