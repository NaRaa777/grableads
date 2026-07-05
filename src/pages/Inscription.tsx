import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Loader2, ArrowRight } from 'lucide-react'
import {
  AuthSplitLayout,
  AuthDivider,
  GoogleButton,
} from '@/components/auth/AuthSplitLayout'
import { PasswordStrengthIndicator } from '@/components/auth/PasswordStrengthIndicator'
import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { isValidEmail, translateAuthError } from '@/lib/auth'
import { FREE_WELCOME_CREDITS } from '@/lib/pricing'

export function InscriptionPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const signupCode = searchParams.get('code') ?? ''
  const [email, setEmail] = useState(searchParams.get('email') ?? '')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!isValidEmail(email)) {
      setError('Veuillez entrer une adresse email valide.')
      return
    }
    if (password.length < 8) {
      setError('Le mot de passe doit contenir au moins 8 caractères.')
      return
    }
    if (password !== confirmPassword) {
      setError('Les mots de passe ne correspondent pas.')
      return
    }
    if (!isSupabaseConfigured) {
      setError('Supabase n\'est pas configuré. Vérifiez votre fichier .env.')
      return
    }

    setLoading(true)

    const { data, error: authError } = await supabase.auth.signUp({
      email: email.trim(),
      password,
    })

    if (authError) {
      setLoading(false)
      setError(translateAuthError(authError.message))
      return
    }

    if (data.session) {
      if (signupCode) {
        const token = data.session.access_token
        await supabase.functions.invoke('redeem-code', {
          body: { code: signupCode },
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        })
      }
      setLoading(false)
      navigate('/app', { replace: true })
      return
    }

    setLoading(false)
    setSuccess(
      'Compte créé ! Vérifiez votre boîte mail pour confirmer votre adresse, puis connectez-vous.',
    )
  }

  return (
    <AuthSplitLayout
      title="Créer votre compte"
      subtitle={`${FREE_WELCOME_CREDITS} crédits offerts, sans carte bancaire`}
      footer={
        <p className="mt-6 text-center text-sm text-muted lg:text-left">
          Déjà un compte ?{' '}
          <Link to="/connexion" className="font-medium text-accent hover:underline">
            Se connecter →
          </Link>
        </p>
      }
    >
      <GoogleButton />
      <AuthDivider />

      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <div>
          <label
            htmlFor="signup-email"
            className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted"
          >
            Email
          </label>
          <input
            id="signup-email"
            type="email"
            autoComplete="email"
            placeholder="jean@marque.com"
            className="input-field mt-2 min-h-12"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div>
          <label
            htmlFor="signup-password"
            className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted"
          >
            Mot de passe
          </label>
          <input
            id="signup-password"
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
            htmlFor="signup-confirm"
            className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted"
          >
            Confirmation mot de passe
          </label>
          <input
            id="signup-confirm"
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

        {success && (
          <p className="text-sm text-accent" role="status">
            {success}
          </p>
        )}

        <button type="submit" className="btn-primary w-full" disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Création…
            </>
          ) : (
            <>
              Créer mon compte
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>
    </AuthSplitLayout>
  )
}
