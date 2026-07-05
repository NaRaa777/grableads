import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Loader2, ArrowRight } from 'lucide-react'
import {
  AuthSplitLayout,
  AuthDivider,
  GoogleButton,
} from '@/components/auth/AuthSplitLayout'
import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { isValidEmail, translateAuthError } from '@/lib/auth'

export function ConnexionPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [email, setEmail] = useState(searchParams.get('email') ?? '')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!isValidEmail(email)) {
      setError('Veuillez entrer une adresse email valide.')
      return
    }
    if (!password.trim()) {
      setError('Veuillez entrer votre mot de passe.')
      return
    }
    if (!isSupabaseConfigured) {
      setError('Supabase n\'est pas configuré. Vérifiez votre fichier .env.')
      return
    }

    setLoading(true)

    const { error: authError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    })

    setLoading(false)

    if (authError) {
      setError(translateAuthError(authError.message))
      return
    }

    navigate('/app', { replace: true })
  }

  return (
    <AuthSplitLayout
      title="Bon retour"
      subtitle="Connectez-vous à votre espace GrabLeads"
      footer={
        <p className="mt-6 text-center text-sm text-muted lg:text-left">
          Pas encore de compte ?{' '}
          <Link to="/inscription" className="font-medium text-accent hover:underline">
            Créer un compte →
          </Link>
        </p>
      }
    >
      <GoogleButton />
      <AuthDivider />

      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <div>
          <label
            htmlFor="login-email"
            className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted"
          >
            Email
          </label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            placeholder="jean@marque.com"
            className="input-field mt-2 min-h-12"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div>
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="login-password"
              className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted"
            >
              Mot de passe
            </label>
            <Link
              to="/mot-de-passe-oublie"
              className="text-xs text-accent hover:underline"
            >
              Mot de passe oublié ?
            </Link>
          </div>
          <input
            id="login-password"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            className="input-field mt-2 min-h-12"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        {error && (
          <p className="text-sm text-red-400" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className="btn-primary w-full" disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Connexion…
            </>
          ) : (
            <>
              Se connecter
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>
    </AuthSplitLayout>
  )
}
