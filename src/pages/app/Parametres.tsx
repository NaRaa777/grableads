import { useState } from 'react'
import { Loader2, Save } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/hooks/useAuth'
import { PageHeader } from '@/components/layout/PageHeader'

export function ParametresPage() {
  const { profile, refreshProfile } = useAuth()
  const [apiKey, setApiKey] = useState(profile?.email_verification_api_key ?? '')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const save = async () => {
    if (!profile) return
    setSaving(true)
    setSaved(false)

    await supabase
      .from('profiles')
      .update({ email_verification_api_key: apiKey || null } as never)
      .eq('id', profile.id)

    await refreshProfile()
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      <PageHeader
        title="Paramètres"
        description="Gérez votre profil et vos clés API"
      />

      <div className="card-premium space-y-6 p-6 sm:space-y-8 sm:p-10">
        <div>
          <label className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
            Email
          </label>
          <input
            type="email"
            className="input-field mt-2.5 min-h-12 opacity-70"
            value={profile?.email ?? ''}
            disabled
          />
        </div>

        <div>
          <label className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
            Clés API de vérification d&apos;emails
          </label>
          <p className="mt-1.5 text-xs leading-relaxed text-muted">
            Apportez vos propres clés (Hunter, NeverBounce, etc.) pour la
            vérification email. Stockées de manière sécurisée.
          </p>
          <input
            type="password"
            placeholder="sk_live_…"
            className="input-field mt-3 min-h-12"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
          />
        </div>

        <button
          type="button"
          className="btn-primary"
          onClick={save}
          disabled={saving}
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          {saved ? 'Enregistré ✓' : 'Enregistrer'}
        </button>
      </div>
    </div>
  )
}
