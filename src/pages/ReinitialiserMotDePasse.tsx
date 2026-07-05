import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Loader2, ArrowRight } from 'lucide-react'
import { AuthSplitLayout } from '@/components/auth/AuthSplitLayout'
import { PasswordStrengthIndicator } from '@/components/auth/PasswordStrengthIndicator'
import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { translateAuthError } from '@/lib/auth'

export function ReinitialiserMotDePassePage() {
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [checkingSession, setCheckingSession] = useState(true)
  const [hasSession, setHasSession] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setCheckingSession(false)
      return
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      setHasSession(Boolean(session))
      setCheckingSession(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setHasSession(Boolean(session))
        setCheckingSession(false)
      },
    )

    return () => subscription.unsubscribe()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (password.length < 8) {
      setError('Le mot de passe doit contenir au moins 8 caractères.')
      return
    }
    if (password !== confirmPassword) {
      setError('Les mots de passe ne correspondent pas.')
      return
    }

    setLoading(true)

    const { error: authError } = await supabase.auth.updateUser({ password })

    setLoading(false)

    if (authError) {
      setError(translateAuthError(authError.message))
      return
    }

    navigate('/app', { replace: true })
  }

  if (checkingSession) {
    return (
      <div className="flex min-h-screen items-center justify-center mesh-bg">
        <Loader2 className="h-8 w-8 animate-spin text-accent" />
      </div>
    )
  }

  if (!hasSession) {
    return (
      <AuthSplitLayout
        title="Lien expiré"
        subtitle="Ce lien de réinitialisation n'est plus valide"
        footer={
          <p className="mt-6 text-center text-sm text-muted lg:text-left">
            <Link
              to="/mot-de-passe-oublie"
              className="font-medium text-accent hover:underline"
            >
              Demander un nouveau lien →
            </Link>
          </p>
        }
      >
        <p className="text-sm leading-relaxed text-muted">
          Le lien a peut-être expiré ou a déjà été utilisé. Demandez un nouveau
          lien de réinitialisation.
        </p>
        <Link
          to="/mot-de-passe-oublie"
          className="btn-primary mt-6 inline-flex w-full justify-center"
        >
          Nouveau lien
        </Link>
      </AuthSplitLayout>
    )
  }

  return (
    <AuthSplitLayout
      title="Nouveau mot de passe"
      subtitle="Choisissez un mot de passe sécurisé pour votre compte"
      footer={
        <p className="mt-6 text-center text-sm text-muted lg:text-left">
          <Link to="/connexion" className="font-medium text-accent hover:underline">
            ← Retour à la connexion
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <div>
          <label
            htmlFor="new-password"
            className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted"
          >
            Nouveau mot de passe
          </label>
          <input
            id="new-password"
            type="password"
            autoComplete="new-password"
            placeholder="Minimum 8 caractères"
            className="input-field mt-2 min-h-12"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <PasswordStrengthIndicator password={password} />
        </div>

        <div>
          <label
            htmlFor="new-password-confirm"
            className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted"
          >
            Confirmation
          </label>
          <input
            id="new-password-confirm"
            type="password"
            autoComplete="new-password"
            placeholder="Retapez votre mot de passe"
            className="input-field mt-2 min-h-12"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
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
              Enregistrement…
            </>
          ) : (
            <>
              Enregistrer le mot de passe
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>
    </AuthSplitLayout>
  )
}
