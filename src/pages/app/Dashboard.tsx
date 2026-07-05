import { useState, useEffect, useCallback, useMemo } from 'react'
import { Search, Loader2, X, AlertCircle, Coins } from 'lucide-react'
import { Link } from 'react-router-dom'
import { BrowserFrame } from '@/components/BrowserFrame'
import { FranceMap } from '@/components/FranceMap'
import { LeadTable } from '@/components/LeadTable'
import { AnimatedCounter } from '@/components/AnimatedCounter'
import { useAuth } from '@/hooks/useAuth'
import { supabase } from '@/lib/supabase'
import { DEPARTMENTS, getDepartmentLabel } from '@/lib/departments'
import { exportLeadsCsv } from '@/lib/export'
import { PageHeader } from '@/components/layout/PageHeader'
import { formatCredits } from '@/lib/utils'
import type { Lead, ScrapeJob } from '@/types/database'

const SCRAPE_COUNT = 30
const QUICK_DEPARTMENTS = ['75', '69', '33', '59', '13', '31']

export function DashboardPage() {
  const { profile, refreshProfile } = useAuth()
  const [query, setQuery] = useState('')
  const [selectedDepts, setSelectedDepts] = useState<string[]>([])
  const [deptSearch, setDeptSearch] = useState('')
  const [showDeptPicker, setShowDeptPicker] = useState(false)
  const [job, setJob] = useState<ScrapeJob | null>(null)
  const [leads, setLeads] = useState<Lead[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const credits = profile?.credits ?? 0
  const estimatedCost = Math.min(SCRAPE_COUNT, credits)
  const insufficientCredits = credits < 1
  const isRunning = job?.status === 'running' || loading

  const filteredDepts = useMemo(() => {
    const q = deptSearch.toLowerCase()
    return DEPARTMENTS.filter(
      (d) => d.name.toLowerCase().includes(q) || d.code.includes(q),
    )
  }, [deptSearch])

  const mapLeads = useMemo(
    () =>
      leads
        .filter((l) => l.lat != null && l.lng != null)
        .map((l) => ({
          id: l.id,
          lat: l.lat!,
          lng: l.lng!,
          name: l.business_name,
          status: l.email_status,
        })),
    [leads],
  )

  const progress = job
    ? Math.min(100, (leads.length / SCRAPE_COUNT) * 100)
    : 0

  const verifiedCount = leads.filter((l) => l.email_status === 'verified').length

  const toggleDept = (code: string) => {
    if (isRunning) return
    setSelectedDepts((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code],
    )
  }

  const loadJobLeads = useCallback(async (jobId: string) => {
    const { data, error } = await supabase
      .from('leads')
      .select('*')
      .eq('job_id', jobId)
      .order('created_at', { ascending: true })

    if (error || !data) return

    setLeads(data as Lead[])
  }, [])

  const syncJob = useCallback(
    async (jobId: string) => {
      const { data } = await supabase
        .from('scrape_jobs')
        .select('*')
        .eq('id', jobId)
        .single()

      if (data) {
        const jobData = data as ScrapeJob
        setJob(jobData)
        if (jobData.status === 'done') refreshProfile()
      }

      await loadJobLeads(jobId)
    },
    [loadJobLeads, refreshProfile],
  )

  const subscribeToLeads = useCallback((jobId: string) => {
    const upsertLead = (lead: Lead) => {
      setLeads((prev) => {
        const idx = prev.findIndex((l) => l.id === lead.id)
        if (idx >= 0) {
          const next = [...prev]
          next[idx] = lead
          return next
        }
        return [...prev, lead]
      })
    }

    const channel = supabase
      .channel(`leads:${jobId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'leads',
        },
        (payload) => {
          const lead = payload.new as Lead
          if (lead.job_id !== jobId) return
          upsertLead(lead)
        },
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'leads',
        },
        (payload) => {
          const lead = payload.new as Lead
          if (lead.job_id !== jobId) return
          upsertLead(lead)
        },
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  useEffect(() => {
    if (!job?.id) return

    void loadJobLeads(job.id)
    const unsubLeads = subscribeToLeads(job.id)

    const jobChannel = supabase
      .channel(`job:${job.id}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'scrape_jobs',
          filter: `id=eq.${job.id}`,
        },
        (payload) => {
          setJob(payload.new as ScrapeJob)
          if ((payload.new as ScrapeJob).status === 'done') {
            refreshProfile()
            void loadJobLeads(job.id)
          }
        },
      )
      .subscribe()

    return () => {
      unsubLeads()
      supabase.removeChannel(jobChannel)
    }
  }, [job?.id, subscribeToLeads, loadJobLeads, refreshProfile])

  const jobId = job?.id
  const jobStatus = job?.status

  useEffect(() => {
    if (!jobId || jobStatus !== 'running') return

    void syncJob(jobId)
    const poll = setInterval(() => void syncJob(jobId), 2500)
    return () => clearInterval(poll)
  }, [jobId, jobStatus, syncJob])

  const startScrape = async () => {
    if (!query.trim()) {
      setError("Indiquez un type d'activité.")
      return
    }
    if (selectedDepts.length === 0) {
      setError('Sélectionnez au moins un département.')
      return
    }
    if (insufficientCredits) {
      setError('Crédits insuffisants.')
      return
    }

    setLoading(true)
    setError('')
    setLeads([])
    setJob(null)

    const { data: sessionData } = await supabase.auth.getSession()
    const token = sessionData.session?.access_token

    const res = await supabase.functions.invoke('start-scrape', {
      body: {
        query: query.trim(),
        departements: selectedDepts,
        count: SCRAPE_COUNT,
      },
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    })

    setLoading(false)

    if (res.error) {
      setError(res.error.message || 'Erreur lors du lancement.')
      return
    }

    if (res.data?.error) {
      setError(String(res.data.error))
      return
    }

    const jobData = res.data?.job as ScrapeJob | undefined
    if (jobData) {
      setJob(jobData)
      refreshProfile()
    }
  }

  const extraDeptCount =
    selectedDepts.length -
    QUICK_DEPARTMENTS.filter((c) => selectedDepts.includes(c)).length

  return (
    <div className="space-y-5 sm:space-y-8">
      <PageHeader
        title="Recherche de leads"
        description="Lancez une extraction en temps réel sur la France entière."
      >
        <div className="card-premium flex items-center gap-3 border-accent/20 bg-accent/5 px-4 py-3 shadow-[0_0_32px_-12px_rgba(46,230,166,0.25)]">
          <Coins className="h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
              Solde crédits
            </p>
            <p className="font-display text-xl font-bold text-accent">
              {formatCredits(credits)}
            </p>
          </div>
        </div>
      </PageHeader>

      <BrowserFrame live={job?.status === 'running'}>
        <div className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="min-w-0 space-y-3">
              <label
                htmlFor="scrape-query"
                className="text-xs font-semibold uppercase tracking-wider text-muted"
              >
                Type d&apos;activité
              </label>
              <div className="input-field flex h-11 items-center gap-2.5 px-3 py-0">
                <Search
                  className="h-4 w-4 shrink-0 text-muted"
                  aria-hidden="true"
                />
                <input
                  id="scrape-query"
                  type="text"
                  className="min-w-0 flex-1 border-0 bg-transparent text-sm text-text outline-none placeholder:text-muted"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  disabled={isRunning}
                  placeholder="Ex. Cabinets dentaires, restaurants…"
                />
              </div>
            </div>

            <div className="min-w-0 space-y-3">
              <label className="text-xs font-semibold uppercase tracking-wider text-muted">
                Où chercher
              </label>
              <div className="flex flex-wrap gap-2">
                {QUICK_DEPARTMENTS.map((code) => {
                  const selected = selectedDepts.includes(code)
                  const dept = DEPARTMENTS.find((d) => d.code === code)
                  return (
                    <button
                      key={code}
                      type="button"
                      disabled={isRunning}
                      onClick={() => toggleDept(code)}
                      className={
                        selected
                          ? 'rounded-full bg-accent/15 px-3 py-1 text-xs font-medium text-accent transition-colors'
                          : 'rounded-full border border-border px-3 py-1 text-xs text-muted transition-colors hover:border-accent/40 hover:text-text disabled:opacity-50'
                      }
                    >
                      {selected ? '✓ ' : ''}
                      <span className="sm:hidden">{code}</span>
                      <span className="hidden sm:inline">
                        {dept?.name ?? code} ({code})
                      </span>
                    </button>
                  )
                })}
                <button
                  type="button"
                  disabled={isRunning}
                  onClick={() => setShowDeptPicker(!showDeptPicker)}
                  className="rounded-full border border-dashed border-border px-3 py-1 text-xs text-muted transition-colors hover:border-accent/40 hover:text-text disabled:opacity-50"
                >
                  {extraDeptCount > 0
                    ? `+ ${extraDeptCount} autres`
                    : '+ Ajouter'}
                </button>
              </div>
            </div>
          </div>

          {showDeptPicker && (
            <div className="rounded-2xl border border-border/80 bg-surface-elevated/60 p-4 backdrop-blur-sm">
              <div className="input-field mb-3 flex h-11 items-center gap-2.5 px-3 py-0">
                <Search
                  className="h-4 w-4 shrink-0 text-muted"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  placeholder="Rechercher un département…"
                  className="min-w-0 flex-1 border-0 bg-transparent text-sm text-text outline-none placeholder:text-muted"
                  value={deptSearch}
                  onChange={(e) => setDeptSearch(e.target.value)}
                  disabled={isRunning}
                />
              </div>
              <div className="max-h-36 overflow-y-auto">
                <div className="flex flex-wrap gap-2">
                  {filteredDepts.map((d) => {
                    const selected = selectedDepts.includes(d.code)
                    return (
                      <button
                        key={d.code}
                        type="button"
                        disabled={isRunning}
                        onClick={() => toggleDept(d.code)}
                        className={
                          selected
                            ? 'rounded-full bg-accent/15 px-3 py-1 text-xs font-medium text-accent'
                            : 'rounded-full border border-border px-3 py-1 text-xs text-muted hover:border-accent/50'
                        }
                      >
                        {selected ? '✓ ' : ''}
                        {d.name} ({d.code})
                      </button>
                    )
                  })}
                </div>
              </div>
              <button
                type="button"
                className="mt-3 text-xs text-muted hover:text-text"
                onClick={() => setShowDeptPicker(false)}
              >
                <X className="mr-1 inline h-3 w-3" />
                Fermer
              </button>
            </div>
          )}

          {selectedDepts.length > 0 && (
            <p className="hidden text-xs text-muted sm:block">
              {selectedDepts.length} département
              {selectedDepts.length > 1 ? 's' : ''} :{' '}
              {selectedDepts.map(getDepartmentLabel).join(', ')}
            </p>
          )}

          {insufficientCredits && !loading && (
            <div className="flex items-start gap-3 rounded-xl border border-accent/30 bg-accent/5 p-4">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
              <div>
                <p className="text-sm font-medium">Crédits insuffisants</p>
                <p className="mt-1 text-sm text-muted">
                  Vous n&apos;avez plus de crédits pour lancer une recherche.
                  Rechargez votre compte pour continuer.
                </p>
                <Link
                  to="/app/credits"
                  className="btn-primary mt-3 inline-flex text-xs"
                >
                  Passer à un plan supérieur
                </Link>
              </div>
            </div>
          )}

          {error && (
            <p className="text-sm text-red-400" role="alert">
              {error}
            </p>
          )}

          <button
            type="button"
            className="btn-primary w-full sm:w-auto"
            onClick={startScrape}
            disabled={
              isRunning ||
              insufficientCredits ||
              !query.trim() ||
              selectedDepts.length === 0
            }
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Lancement…
              </>
            ) : job?.status === 'running' ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Recherche en cours…
              </>
            ) : (
              `Lancer la recherche (jusqu'à ${estimatedCost} leads)`
            )}
          </button>

          <FranceMap
            selectedDepartments={selectedDepts}
            leads={mapLeads}
            interactive
            height="320px"
            focusMode={
              isRunning
                ? 'search'
                : selectedDepts.length > 0
                  ? 'selection'
                  : 'idle'
            }
            onDepartmentToggle={isRunning ? undefined : toggleDept}
            autoFitMarkers={false}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-border/80 bg-surface-elevated/60 p-4 backdrop-blur-sm sm:p-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                Leads trouvés
              </p>
              <p className="mt-1 font-display text-3xl font-bold">
                <AnimatedCounter value={leads.length} />
              </p>
              <div className="mt-3 h-1 overflow-hidden rounded-full bg-border/30">
                <div
                  className="h-full rounded-full bg-accent transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
              {job?.status === 'running' && (
                <p className="mt-2 flex items-center gap-2 text-xs text-muted">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  Vérification des emails… ({verifiedCount} vérifiés)
                </p>
              )}
              {job?.status === 'done' && (
                <p className="mt-2 text-xs text-success">
                  ✓ Recherche terminée
                </p>
              )}
              {job?.status === 'failed' && (
                <p className="mt-2 text-xs text-red-400">
                  La recherche a échoué. Réessayez.
                </p>
              )}
            </div>
          </div>

          <LeadTable
            leads={leads}
            animateRows={false}
            onExport={() => exportLeadsCsv(leads, `grableads-${job?.id ?? 'export'}.csv`)}
          />
        </div>
      </BrowserFrame>

      {!job && leads.length === 0 && !loading && (
        <p className="text-center text-sm text-muted">
          Configurez votre recherche ci-dessus, puis lancez l&apos;extraction.
          Les leads apparaîtront en direct dans le tableau.
        </p>
      )}
    </div>
  )
}
