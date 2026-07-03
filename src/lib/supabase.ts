import { createClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL ?? ''
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY ?? ''

export const isSupabaseConfigured =
  Boolean(supabaseUrl) && Boolean(supabaseAnonKey)

/** URL de redirection après clic sur le magic link Supabase */
export const AUTH_REDIRECT_URL =
  import.meta.env.VITE_AUTH_REDIRECT_URL ??
  'https://scrapping-green.vercel.app/app'

export function getAuthRedirectUrl(): string {
  if (import.meta.env.VITE_AUTH_REDIRECT_URL) {
    return import.meta.env.VITE_AUTH_REDIRECT_URL
  }
  if (import.meta.env.DEV && typeof window !== 'undefined') {
    return `${window.location.origin}/app`
  }
  return AUTH_REDIRECT_URL
}

export const supabase = createClient<Database>(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder',
  {
    auth: {
      detectSessionInUrl: true,
      persistSession: true,
      autoRefreshToken: true,
      flowType: 'pkce',
    },
  },
)

export function hasAuthParamsInUrl(): boolean {
  if (typeof window === 'undefined') return false
  const { hash, search } = window.location
  return (
    hash.includes('access_token') ||
    hash.includes('type=magiclink') ||
    search.includes('code=')
  )
}
