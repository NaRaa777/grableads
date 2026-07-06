import * as Dialog from '@radix-ui/react-dialog'
import {
  Copy,
  Loader2,
  Lock,
  Sparkles,
  X,
  Zap,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn, formatDate } from '@/lib/utils'
import { getDepartmentLabel } from '@/lib/departments'
import { scoreBadgeVariant } from '@/lib/ai'
import type { Lead } from '@/types/database'

export interface LeadWithJob extends Lead {
  scrape_jobs?: { query: string } | null
}

interface LeadDrawerProps {
  lead: LeadWithJob | null
  open: boolean
  onOpenChange: (open: boolean) => void
  isPro: boolean
  scoring: boolean
  pitching: boolean
  onScore: (leadId: string, regenerate: boolean) => void
  onGeneratePitch: (leadId: string, regenerate: boolean) => void
}

function StatusPill({ status }: { status: Lead['email_status'] }) {
  const labels = {
    verified: 'Vérifié',
    invalid: 'Invalide',
    checking: 'Vérification',
    pending: 'En attente',
  }
  return (
    <span
      className={cn(
        'rounded-full px-2 py-0.5 text-xs font-medium',
        status === 'verified' && 'bg-success-bg text-success',
        status === 'invalid' && 'bg-red-500/15 text-red-400',
        (status === 'checking' || status === 'pending') && 'bg-surface-2 text-muted',
      )}
    >
      {labels[status]}
    </span>
  )
}

function ProUpsell() {
  return (
    <div className="rounded-xl border border-accent/25 bg-accent/5 p-4">
      <div className="flex items-center gap-2 text-sm font-semibold text-accent">
        <Lock className="h-4 w-4" />
        Fonctionnalité Pro
      </div>
      <p className="mt-2 text-sm text-muted">
        Scoring IA et accroches de prospection personnalisées sont réservés à
        l&apos;offre Pro.
      </p>
      <Link to="/app/credits" className="btn-primary mt-3 inline-flex text-xs">
        Passer à l&apos;offre Pro
      </Link>
    </div>
  )
}

export function LeadDrawer({
  lead,
  open,
  onOpenChange,
  isPro,
  scoring,
  pitching,
  onScore,
  onGeneratePitch,
}: LeadDrawerProps) {
  if (!lead) return null

  const scoreVariant = scoreBadgeVariant(lead.ai_score)
  const hasScore = lead.ai_score != null
  const hasPitch = Boolean(lead.ai_pitch)

  const copyPitch = async () => {
    if (!lead.ai_pitch) return
    await navigator.clipboard.writeText(lead.ai_pitch)
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm" />
        <Dialog.Content className="card-premium fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-border shadow-2xl focus:outline-none">
          <div className="flex items-start justify-between gap-3 border-b border-border/80 p-5">
            <div className="min-w-0">
              <Dialog.Title className="font-display text-lg font-bold">
                {lead.business_name}
              </Dialog.Title>
              <Dialog.Description className="mt-1 text-sm text-muted">
                {getDepartmentLabel(lead.departement_code)} ·{' '}
                {formatDate(lead.created_at)}
              </Dialog.Description>
            </div>
            <Dialog.Close className="rounded-lg p-1 text-muted hover:bg-surface-2 hover:text-text">
              <X className="h-5 w-5" />
            </Dialog.Close>
          </div>

          <div className="flex-1 space-y-6 overflow-y-auto p-5">
            <section className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
                Coordonnées
              </h3>
              <dl className="space-y-2 text-sm">
                <div>
                  <dt className="text-muted">Email</dt>
                  <dd className="flex items-center gap-2 font-medium">
                    {lead.email ?? '—'}
                    <StatusPill status={lead.email_status} />
                  </dd>
                </div>
                <div>
                  <dt className="text-muted">Téléphone</dt>
                  <dd>{lead.phone ?? '—'}</dd>
                </div>
                <div>
                  <dt className="text-muted">Site web</dt>
                  <dd>{lead.website ?? '—'}</dd>
                </div>
                <div>
                  <dt className="text-muted">Adresse</dt>
                  <dd>{lead.address ?? '—'}</dd>
                </div>
                {lead.scrape_jobs?.query && (
                  <div>
                    <dt className="text-muted">Recherche source</dt>
                    <dd>{lead.scrape_jobs.query}</dd>
                  </div>
                )}
              </dl>
            </section>

            <section className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
                Score IA
              </h3>
              {!isPro ? (
                <ProUpsell />
              ) : (
                <div className="rounded-xl border border-border/80 bg-surface-elevated/50 p-4">
                  {hasScore ? (
                    <div className="space-y-2">
                      <span
                        className={cn(
                          'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-bold',
                          scoreVariant === 'high' && 'bg-success-bg text-success',
                          scoreVariant === 'mid' && 'bg-amber-500/15 text-amber-400',
                          scoreVariant === 'low' && 'bg-surface-2 text-muted',
                        )}
                        title={lead.ai_score_reason ?? undefined}
                      >
                        <Zap className="h-3.5 w-3.5" />
                        {lead.ai_score}/100
                      </span>
                      <p className="text-sm text-muted">{lead.ai_score_reason}</p>
                    </div>
                  ) : (
                    <p className="text-sm text-muted">
                      Pas encore scoré — évaluez le potentiel de ce prospect.
                    </p>
                  )}
                  <button
                    type="button"
                    className="btn-outline mt-3 text-xs"
                    disabled={scoring}
                    onClick={() => onScore(lead.id, hasScore)}
                  >
                    {scoring ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Zap className="h-3.5 w-3.5" />
                    )}
                    {hasScore ? 'Régénérer le score' : 'Scorer'}
                  </button>
                </div>
              )}
            </section>

            <section className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
                Accroche de prospection
              </h3>
              {!isPro ? (
                <ProUpsell />
              ) : (
                <div className="rounded-xl border border-border/80 bg-surface-elevated/50 p-4">
                  {hasPitch ? (
                    <p className="whitespace-pre-wrap text-sm leading-relaxed">
                      {lead.ai_pitch}
                    </p>
                  ) : (
                    <p className="text-sm text-muted">
                      Générez une accroche personnalisée pour contacter ce
                      prospect.
                    </p>
                  )}
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      className="btn-primary text-xs"
                      disabled={pitching}
                      onClick={() => onGeneratePitch(lead.id, hasPitch)}
                    >
                      {pitching ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="h-3.5 w-3.5" />
                      )}
                      {hasPitch ? 'Régénérer' : 'Générer une accroche'}
                    </button>
                    {hasPitch && (
                      <button
                        type="button"
                        className="btn-outline text-xs"
                        onClick={() => void copyPitch()}
                      >
                        <Copy className="h-3.5 w-3.5" />
                        Copier le texte
                      </button>
                    )}
                  </div>
                </div>
              )}
            </section>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
