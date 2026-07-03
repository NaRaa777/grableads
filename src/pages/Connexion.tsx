import { useState, useEffect } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Logo } from '@/components/Logo'
import { OtpInput } from '@/components/OtpInput'
import { supabase, isSupabaseConfigured, getAuthRedirectUrl } from '@/lib/supabase'

export function ConnexionPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const signupCode = searchParams.get('code') ?? ''
  const [step, setStep] = useState<'email' | 'otp'>('email')
  const [email, setEmail] = useState(searchParams.get('email') ?? '')
  const [otp, setOtp] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [countdown, setCountdown] = useState(0)

  useEffect(() => {
    if (countdown <= 0) return
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000)
    return () => clearTimeout(t)
  }, [countdown])

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (session && (event === 'SIGNED_IN' || event === 'INITIAL_SESSION')) {
          navigate('/app', { replace: true })
        }
      },
    )
    return () => subscription.unsubscribe()
  }, [navigate])

  const sendOtp = async () => {
    if (!email.trim()) {
      setError('Veuillez entrer votre adresse email.')
      return
    }
    if (!isSupabaseConfigured) {
      setError('Supabase n\'est pas configuré. Vérifiez votre fichier .env.')
      return
    }

    setLoading(true)
    setError('')

    const { error: authError } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: {
        shouldCreateUser: true,
        emailRedirectTo: getAuthRedirectUrl(),
      },
    })

    setLoading(false)

    if (authError) {
      setError(authError.message)
      return
    }

    setStep('otp')
    setCountdown(60)
  }

  const verifyOtp = async (code: string) => {
    setLoading(true)
    setError('')

    const { error: authError } = await supabase.auth.verifyOtp({
      email: email.trim(),
      token: code,
      type: 'email',
    })

    setLoading(false)

    if (authError) {
      setError(
        authError.message.includes('expired')
          ? 'Code expiré. Demandez un nouveau code.'
          : 'Code invalide. Vérifiez et réessayez.',
      )
      setOtp('')
      return
    }

    if (signupCode) {
      const { data: sessionData } = await supabase.auth.getSession()
      const token = sessionData.session?.access_token
      await supabase.functions.invoke('redeem-code', {
        body: { code: signupCode },
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      })
    }

    navigate('/app')
  }

  const resend = async () => {
    if (countdown > 0) return
    await sendOtp()
  }

  return (
    <div className="mesh-bg flex min-h-screen flex-col items-center justify-center px-4 py-12 pb-[max(3rem,env(safe-area-inset-bottom))]">
      <div className="orb orb-accent left-1/4 top-20 h-64 w-64 -translate-x-1/2 opacity-40" aria-hidden="true" />

      <Link to="/" className="relative mb-8 transition-opacity hover:opacity-90">
        <Logo size="lg" />
      </Link>

      <div className="relative w-full max-w-md">
        <p className="mb-6 text-center text-sm text-muted">
          Connectez-vous pour continuer
        </p>

        <div className="card-premium p-6 sm:p-8">
          {step === 'email' ? (
            <>
              <label className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                Adresse email
              </label>
              <input
                type="email"
                placeholder="vous@exemple.com"
                className="input-field mt-2.5 min-h-12"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && sendOtp()}
                autoFocus
              />
              {error && (
                <p className="mt-3 text-sm text-red-400" role="alert">
                  {error}
                </p>
              )}
              <button
                type="button"
                className="btn-primary mt-6 w-full"
                onClick={sendOtp}
                disabled={loading}
              >
                {loading ? 'Envoi…' : 'Recevoir le code de connexion →'}
              </button>
              <p className="mt-4 text-center text-xs leading-relaxed text-muted">
                Un code à 6 chiffres ou un lien magique sera envoyé à votre email.
              </p>
            </>
          ) : (
            <>
              <p className="text-center text-sm text-muted">
                Code envoyé à{' '}
                <span className="font-medium text-text">{email}</span>
              </p>
              <div className="mt-6">
                <OtpInput
                  value={otp}
                  onChange={setOtp}
                  onComplete={verifyOtp}
                  disabled={loading}
                  error={Boolean(error)}
                />
              </div>
              {error && (
                <p className="mt-3 text-center text-sm text-red-400" role="alert">
                  {error}
                </p>
              )}
              <button
                type="button"
                className="mt-5 w-full text-center text-sm text-muted transition-colors hover:text-accent disabled:opacity-50"
                onClick={resend}
                disabled={countdown > 0 || loading}
              >
                {countdown > 0
                  ? `Renvoyer le code (${countdown}s)`
                  : 'Renvoyer le code'}
              </button>
              <button
                type="button"
                className="mt-2 w-full text-center text-xs text-muted transition-colors hover:text-text"
                onClick={() => {
                  setStep('email')
                  setOtp('')
                  setError('')
                }}
              >
                Changer d&apos;email
              </button>
            </>
          )}
        </div>
      </div>

      <p className="relative mt-8 max-w-sm text-center text-xs leading-relaxed text-muted">
        Données professionnelles publiques · Prospection B2B avec désinscription
        à tout moment ·{' '}
        <Link to="/confidentialite" className="font-medium text-accent hover:underline">
          Confidentialité
        </Link>
      </p>
    </div>
  )
}
