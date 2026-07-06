import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Download,
  FileSpreadsheet,
  Loader2,
  Lock,
  Search,
  Sparkles,
  Users,
  Zap,
} from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/hooks/useAuth'
import { useToast } from '@/components/Toast'
import { PageHeader } from '@/components/layout/PageHeader'
import { LeadDrawer, type LeadWithJob } from '@/components/prospects/LeadDrawer'
import { invokeGeneratePitch, invokeScoreLead, scoreBadgeVariant } from '@/lib/ai'
import { isProPlan } from '@/lib/plans'
import { exportLeadsCsv, exportLeadsXlsx } from '@/lib/export'
import { DEPARTMENTS } from '@/lib/departments'
import { cn } from '@/lib/utils'
import type { EmailStatus, Lead } from '@/types/database'

type SortKey = 'recent' | 'score' | 'name'
type ScoreFilter = 'all' | 'scored' | 'unscored'

export function ProspectsPage() {
  const { user, profile, refreshProfile } = useAuth()
  const { toast } = useToast()
  const isPro = isProPlan(profile?.plan)

  const [leads, setLeads] = useState<LeadWithJob[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [deptFilter, setDeptFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState<EmailStatus | 'all'>('all')
  const [scoreFilter, setScoreFilter] = useState<ScoreFilter>('all')
  const [sort, setSort] = useState<SortKey>('recent')
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [drawerLead, setDrawerLead] = useState<LeadWithJob | null>(null)
  const [scoringId, setScoringId] = useState<string | null>(null)
  const [pitchingId, setPitchingId] = useState<string | null>(null)
  const [bulkScoring, setBulkScoring] = useState(false)
  const [bulkProgress, setBulkProgress] = useState({ done: 0, total: 0 })

  const loadLeads = useCallback(async () => {
    if (!user) return
    setLoading(true)
    const { data, error } = await supabase
      .from('leads')
      .select('*, scrape_jobs ( query )')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (error) {
      toast(error.message, 'error')
    } else {
      setLeads((data as LeadWithJob[]) ?? [])
    }
    setLoading(false)
  }, [user, toast])

  useEffect(() => {
    void loadLeads()
  }, [loadLeads])

  const filtered = useMemo(() => {
    let list = [...leads]

    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter((l) => l.business_name.toLowerCase().includes(q))
    }
    if (deptFilter !== 'all') {
      list = list.filter((l) => l.departement_code === deptFilter)
    }
    if (statusFilter !== 'all') {
      list = list.filter((l) => l.email_status === statusFilter)
    }
    if (scoreFilter === 'scored') {
      list = list.filter((l) => l.ai_score != null)
    } else if (scoreFilter === 'unscored') {
      list = list.filter((l) => l.ai_score == null)
    }

    list.sort((a, b) => {
      if (sort === 'name') {
        return a.business_name.localeCompare(b.business_name, 'fr')
      }
      if (sort === 'score') {
        return (b.ai_score ?? -1) - (a.ai_score ?? -1)
      }
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    })

    return list
  }, [leads, search, deptFilter, statusFilter, scoreFilter, sort])

  const selectedLeads = useMemo(
    () => filtered.filter((l) => selected.has(l.id)),
    [filtered, selected],
  )

  const updateLead = (id: string, patch: Partial<Lead>) => {
    setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, ...patch } : l)))
    setDrawerLead((prev) =>
      prev?.id === id ? { ...prev, ...patch } : prev,
    )
  }

  const handleScore = async (leadId: string, _regenerate: boolean) => {
    if (!isPro) return
    setScoringId(leadId)
    try {
      const result = await invokeScoreLead(leadId)
      updateLead(leadId, {
        ai_score: result.score,
        ai_score_reason: result.reason,
      })
      await refreshProfile()
      toast('Score IA mis à jour', 'success')
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Erreur scoring', 'error')
    } finally {
      setScoringId(null)
    }
  }

  const handlePitch = async (leadId: string, _regenerate: boolean) => {
    if (!isPro) return
    setPitchingId(leadId)
    try {
      const result = await invokeGeneratePitch(leadId)
      updateLead(leadId, {
        ai_pitch: result.pitch,
        ai_pitch_generated_at: result.ai_pitch_generated_at,
      })
      await refreshProfile()
      toast('Accroche générée', 'success')
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Erreur génération', 'error')
    } finally {
      setPitchingId(null)
    }
  }

  const handleBulkScore = async () => {
    if (!isPro || selectedLeads.length === 0) return
    const toScore = [...selectedLeads]
    const credits = profile?.ai_credits ?? 0
    const max = Math.min(toScore.length, credits)

    if (max === 0) {
      toast('Crédits IA épuisés', 'error')
      return
    }

    setBulkScoring(true)
    setBulkProgress({ done: 0, total: max })

    for (let i = 0; i < max; i++) {
      try {
        const result = await invokeScoreLead(toScore[i].id)
        updateLead(toScore[i].id, {
          ai_score: result.score,
          ai_score_reason: result.reason,
        })
        setBulkProgress({ done: i + 1, total: max })
      } catch (err) {
        toast(
          err instanceof Error ? err.message : 'Scoring interrompu',
          'error',
        )
        break
      }
    }

    await refreshProfile()
    setBulkScoring(false)
    if (max < toScore.length) {
      toast(
        `Scoring arrêté : solde IA insuffisant (${max}/${toScore.length})`,
        'error',
      )
    } else {
      toast(`${max} prospect${max > 1 ? 's' : ''} scoré${max > 1 ? 's' : ''}`, 'success')
    }
  }

  const toggleAll = () => {
    if (selected.size === filtered.length) {
      setSelected(new Set())
    } else {
      setSelected(new Set(filtered.map((l) => l.id)))
    }
  }

  const toggleOne = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Mes prospects"
          description="Tous les leads scrapés, tous jobs confondus"
        />
        <div className="card-premium space-y-3 p-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-12 animate-pulse rounded-xl bg-surface-2/60"
            />
          ))}
        </div>
      </div>
    )
  }

  if (leads.length === 0) {
    return (
      <div className="space-y-6 sm:space-y-8">
        <PageHeader
          title="Mes prospects"
          description="Tous les leads scrapés, tous jobs confondus"
        />
        <div className="card-premium flex flex-col items-center gap-4 p-12 text-center sm:p-16">
          <Users className="h-12 w-12 text-muted/50" />
          <div>
            <p className="font-display text-lg font-bold">Aucun prospect</p>
            <p className="mt-2 text-sm text-muted">
              Lancez une recherche pour commencer à constituer votre liste.
            </p>
          </div>
          <Link to="/app" className="btn-primary">
            Lancer une recherche
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-5 sm:space-y-8">
      <PageHeader
        title="Mes prospects"
        description="Tous les leads scrapés, tous jobs confondus"
      >
        {isPro && (
          <div className="card-premium flex items-center gap-2 border-accent/20 bg-accent/5 px-4 py-2.5 text-sm">
            <Sparkles className="h-4 w-4 text-accent" />
            <span className="font-semibold text-accent">
              {profile?.ai_credits ?? 0} crédits IA restants
            </span>
          </div>
        )}
      </PageHeader>

      <div className="flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-center">
        <div className="input-field flex h-11 min-w-0 flex-1 items-center gap-2.5 px-3 py-0 lg:max-w-xs">
          <Search className="h-4 w-4 shrink-0 text-muted" />
          <input
            type="search"
            placeholder="Rechercher une entreprise…"
            className="min-w-0 flex-1 border-0 bg-transparent text-sm outline-none placeholder:text-muted"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="input-field lg:max-w-[160px]"
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value)}
        >
          <option value="all">Tous départements</option>
          {DEPARTMENTS.map((d) => (
            <option key={d.code} value={d.code}>
              {d.name} ({d.code})
            </option>
          ))}
        </select>
        <select
          className="input-field lg:max-w-[150px]"
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as EmailStatus | 'all')
          }
        >
          <option value="all">Tous statuts</option>
          <option value="verified">Vérifié</option>
          <option value="invalid">Invalide</option>
          <option value="checking">Vérification</option>
          <option value="pending">En attente</option>
        </select>
        <select
          className="input-field lg:max-w-[150px]"
          value={scoreFilter}
          onChange={(e) => setScoreFilter(e.target.value as ScoreFilter)}
        >
          <option value="all">Score IA : tous</option>
          <option value="scored">Scorés</option>
          <option value="unscored">Non scorés</option>
        </select>
        <select
          className="input-field lg:max-w-[170px]"
          value={sort}
          onChange={(e) => setSort(e.target.value as SortKey)}
        >
          <option value="recent">Plus récent</option>
          <option value="score">Score IA ↓</option>
          <option value="name">Nom A→Z</option>
        </select>
      </div>

      {selected.size > 0 && (
        <div className="card-premium flex flex-wrap items-center gap-2 p-3">
          <span className="text-sm text-muted">
            {selected.size} sélectionné{selected.size > 1 ? 's' : ''}
          </span>
          {isPro && (
            <button
              type="button"
              className="btn-outline text-xs"
              disabled={bulkScoring}
              onClick={() => void handleBulkScore()}
            >
              {bulkScoring ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Zap className="h-3.5 w-3.5" />
              )}
              Scorer la sélection
            </button>
          )}
          <button
            type="button"
            className="btn-outline text-xs"
            onClick={() =>
              exportLeadsCsv(selectedLeads, 'grableads-prospects.csv', isPro)
            }
          >
            <Download className="h-3.5 w-3.5" />
            CSV
          </button>
          <button
            type="button"
            className="btn-outline text-xs"
            onClick={() =>
              exportLeadsXlsx(selectedLeads, 'grableads-prospects.xlsx', isPro)
            }
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            XLSX
          </button>
        </div>
      )}

      {bulkScoring && (
        <div className="card-premium p-4">
          <p className="text-sm text-muted">
            Scoring en cours… {bulkProgress.done}/{bulkProgress.total}
          </p>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-border/30">
            <div
              className="h-full rounded-full bg-accent transition-all"
              style={{
                width: `${bulkProgress.total ? (bulkProgress.done / bulkProgress.total) * 100 : 0}%`,
              }}
            />
          </div>
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-border/80 bg-surface/40">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] text-left text-sm">
            <thead>
              <tr className="border-b border-border/80 bg-surface-elevated/80 text-[11px] uppercase tracking-[0.12em] text-muted">
                <th className="w-10 px-3 py-2.5">
                  <input
                    type="checkbox"
                    checked={
                      filtered.length > 0 && selected.size === filtered.length
                    }
                    onChange={toggleAll}
                    aria-label="Tout sélectionner"
                  />
                </th>
                <th className="px-3 py-2.5 font-medium">Entreprise</th>
                <th className="px-3 py-2.5 font-medium">Email</th>
                <th className="px-3 py-2.5 font-medium">Téléphone</th>
                <th className="px-3 py-2.5 font-medium">Dépt.</th>
                <th className="px-3 py-2.5 font-medium">Score IA</th>
                <th className="px-3 py-2.5 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-3 py-10 text-center text-muted">
                    Aucun résultat pour ces filtres
                  </td>
                </tr>
              ) : (
                filtered.map((lead) => (
                  <tr
                    key={lead.id}
                    className="cursor-pointer border-b border-border/50 transition-colors hover:bg-surface-2/40"
                    onClick={() => setDrawerLead(lead)}
                  >
                    <td
                      className="px-3 py-2.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <input
                        type="checkbox"
                        checked={selected.has(lead.id)}
                        onChange={() => toggleOne(lead.id)}
                        aria-label={`Sélectionner ${lead.business_name}`}
                      />
                    </td>
                    <td className="max-w-[180px] truncate px-3 py-2.5 font-medium">
                      {lead.business_name}
                    </td>
                    <td className="max-w-[160px] truncate px-3 py-2.5 text-muted">
                      {lead.email ?? '—'}
                    </td>
                    <td className="px-3 py-2.5 text-muted">
                      {lead.phone ?? '—'}
                    </td>
                    <td className="px-3 py-2.5 text-muted">
                      {lead.departement_code}
                    </td>
                    <td
                      className="px-3 py-2.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {!isPro ? (
                        <span
                          className="inline-flex items-center gap-1 text-xs text-muted"
                          title="Disponible avec l'offre Pro"
                        >
                          <Lock className="h-3 w-3" />
                          Pro
                        </span>
                      ) : lead.ai_score != null ? (
                        <button
                          type="button"
                          className={cn(
                            'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold',
                            scoreBadgeVariant(lead.ai_score) === 'high' &&
                              'bg-success-bg text-success',
                            scoreBadgeVariant(lead.ai_score) === 'mid' &&
                              'bg-amber-500/15 text-amber-400',
                            scoreBadgeVariant(lead.ai_score) === 'low' &&
                              'bg-surface-2 text-muted',
                          )}
                          title={lead.ai_score_reason ?? undefined}
                          onClick={() => setDrawerLead(lead)}
                        >
                          <Zap className="h-3 w-3" />
                          {lead.ai_score}
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="inline-flex items-center gap-1 text-xs text-accent hover:underline"
                          disabled={scoringId === lead.id}
                          onClick={() => void handleScore(lead.id, false)}
                        >
                          {scoringId === lead.id ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : (
                            <Zap className="h-3 w-3" />
                          )}
                          Scorer
                        </button>
                      )}
                    </td>
                    <td
                      className="px-3 py-2.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        className="text-xs text-accent hover:underline"
                        onClick={() => setDrawerLead(lead)}
                      >
                        Voir la fiche
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <LeadDrawer
        lead={drawerLead}
        open={Boolean(drawerLead)}
        onOpenChange={(open) => !open && setDrawerLead(null)}
        isPro={isPro}
        scoring={scoringId === drawerLead?.id}
        pitching={pitchingId === drawerLead?.id}
        onScore={handleScore}
        onGeneratePitch={handlePitch}
      />
    </div>
  )
}
