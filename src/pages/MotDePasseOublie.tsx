import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Loader2, ArrowRight } from 'lucide-react'
import { AuthSplitLayout } from '@/components/auth/AuthSplitLayout'
import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { getPasswordResetRedirectUrl, isValidEmail, translateAuthError } from '@/lib/auth'

export function MotDePasseOubliePage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess(false)

    if (!isValidEmail(email)) {
      setError('Veuillez entrer une adresse email valide.')
      return
    }
    if (!isSupabaseConfigured) {
      setError('Supabase n\'est pas configuré. Vérifiez votre fichier .env.')
      return
    }

    setLoading(true)

    const { error: authError } = await supabase.auth.resetPasswordForEmail(
      email.trim(),
      { redirectTo: getPasswordResetRedirectUrl() },
    )

    setLoading(false)

    if (authError) {
      setError(translateAuthError(authError.message))
      return
    }

    setSuccess(true)
  }

  return (
    <AuthSplitLayout
      title="Mot de passe oublié"
      subtitle="Nous vous enverrons un lien de réinitialisation par email"
      footer={
        <p className="mt-6 text-center text-sm text-muted lg:text-left">
          <Link to="/connexion" className="font-medium text-accent hover:underline">
            ← Retour à la connexion
          </Link>
        </p>
      }
    >
      {success ? (
        <div className="space-y-4">
          <p className="text-sm leading-relaxed text-muted">
            Si un compte existe avec cette adresse, un email de réinitialisation
            vient d&apos;être envoyé. Consultez votre boîte de réception.
          </p>
          <Link to="/connexion" className="btn-outline inline-flex w-full justify-center">
            Retour à la connexion
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <div>
            <label
              htmlFor="reset-email"
              className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted"
            >
              Email
            </label>
            <input
              id="reset-email"
              type="email"
              autoComplete="email"
              placeholder="jean@marque.com"
              className="input-field mt-2 min-h-12"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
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
                Envoi…
              </>
            ) : (
              <>
                Envoyer le lien
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>
      )}
    </AuthSplitLayout>
  )
}
