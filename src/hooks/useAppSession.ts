import { useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/hooks/useAuth'

/**
 * Confirme la session au chargement de /app (magic link, refresh, etc.)
 */
export function useAppSession() {
  const { refreshProfile } = useAuth()

  useEffect(() => {
    let active = true

    const syncSession = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (active && session) {
        await refreshProfile()
      }
    }

    void syncSession()

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (
          session &&
          (event === 'SIGNED_IN' ||
            event === 'INITIAL_SESSION' ||
            event === 'TOKEN_REFRESHED')
        ) {
          void refreshProfile()
        }
      },
    )

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [refreshProfile])
}
