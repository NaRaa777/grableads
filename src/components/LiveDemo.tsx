import { useCallback, useMemo, useRef, useState } from 'react'
import { Search, Loader2, X, Play } from 'lucide-react'
import { BrowserFrame } from './BrowserFrame'
import { FranceMap } from './FranceMap'
import { LeadTable } from './LeadTable'
import { AnimatedCounter } from './AnimatedCounter'
import { DEPARTMENTS, getDepartmentLabel } from '@/lib/departments'
import { generateDemoLeads } from '@/lib/demo-provider'
import type { Lead } from '@/types/database'

const DEMO_MAX_LEADS = 12
const QUICK_DEPARTMENTS = ['75', '69', '33', '59', '13', '31']

export function LiveDemo() {
  const [query, setQuery] = useState('Cabinets dentaires')
  const [selectedDepts, setSelectedDepts] = useState(['75', '69', '33'])
  const [deptSearch, setDeptSearch] = useState('')
  const [showDeptPicker, setShowDeptPicker] = useState(false)
  const [leads, setLeads] = useState<Lead[]>([])
  const [running, setRunning] = useState(false)
  const [done, setDone] = useState(false)
  const [verifying, setVerifying] = useState(false)
  const [error, setError] = useState('')
  const runIdRef = useRef(0)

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

  const progress = running
    ? Math.min(95, (leads.length / DEMO_MAX_LEADS) * 90 + 5)
    : done
      ? 100
      : 0

  const toggleDept = (code: string) => {
    if (running) return
    setSelectedDepts((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code],
    )
  }

  const startDemo = useCallback(async () => {
    if (!query.trim()) {
      setError('Indiquez un type d\'activité.')
      return
    }
    if (selectedDepts.length === 0) {
      setError('Sélectionnez au moins un département.')
      return
    }

    const runId = ++runIdRef.current
    setError('')
    setRunning(true)
    setDone(false)
    setVerifying(false)
    setLeads([])

    let count = 0

    try {
      for await (const generated of generateDemoLeads(
        query.trim(),
        selectedDepts,
        DEMO_MAX_LEADS,
      )) {
        if (runId !== runIdRef.current) return

        const lead: Lead = {
          id: `demo-${runId}-${count}`,
          job_id: 'demo',
          user_id: 'demo',
          ...generated,
          email_status: 'checking',
          ai_score: null,
          ai_score_reason: null,
          ai_pitch: null,
          ai_pitch_generated_at: null,
          created_at: new Date().toISOString(),
        }

        setLeads((prev) => [...prev, lead])
        count++

        if (count >= 3) setVerifying(true)

        const leadId = lead.id
        setTimeout(() => {
          if (runId !== runIdRef.current) return
          setLeads((prev) =>
            prev.map((l) =>
              l.id === leadId ? { ...l, email_status: 'verified' } : l,
            ),
          )
        }, 1000 + Math.random() * 1000)
      }

      if (runId !== runIdRef.current) return
      setDone(true)
    } finally {
      if (runId === runIdRef.current) {
        setRunning(false)
        setVerifying(false)
      }
    }
  }, [query, selectedDepts])

  const stopDemo = () => {
    runIdRef.current += 1
    setRunning(false)
    setVerifying(false)
  }

  return (
    <BrowserFrame live={running}>
      <div className="space-y-4">
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="min-w-0 space-y-3">
            <label
              htmlFor="demo-query"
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
                id="demo-query"
                type="text"
                className="min-w-0 flex-1 border-0 bg-transparent text-sm text-text outline-none placeholder:text-muted"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                disabled={running}
                placeholder="Ex. Cabinets dentaires…"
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
                    disabled={running}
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
                disabled={running}
                onClick={() => setShowDeptPicker(!showDeptPicker)}
                className="rounded-full border border-dashed border-border px-3 py-1 text-xs text-muted transition-colors hover:border-accent/40 hover:text-text disabled:opacity-50"
              >
                {selectedDepts.length >
                QUICK_DEPARTMENTS.filter((c) => selectedDepts.includes(c)).length
                  ? `+ ${selectedDepts.length - QUICK_DEPARTMENTS.filter((c) => selectedDepts.includes(c)).length} autres`
                  : '+ Ajouter'}
              </button>
            </div>
          </div>
        </div>

        {showDeptPicker && (
          <div className="rounded-2xl border border-border/80 bg-surface-elevated/60 p-4 backdrop-blur-sm">
            <div className="input-field mb-3 flex h-11 items-center gap-2.5 px-3 py-0">
              <Search className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
              <input
                type="search"
                placeholder="Rechercher un département…"
                className="min-w-0 flex-1 border-0 bg-transparent text-sm text-text outline-none placeholder:text-muted"
                value={deptSearch}
                onChange={(e) => setDeptSearch(e.target.value)}
                disabled={running}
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
                      disabled={running}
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

        {error && (
          <p className="text-sm text-red-400" role="alert">
            {error}
          </p>
        )}

        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
          <button
            type="button"
            className="btn-primary w-full sm:w-auto"
            onClick={startDemo}
            disabled={running}
          >
            {running ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Recherche en cours…
              </>
            ) : (
              <>
                <Play className="h-4 w-4" />
                {done ? 'Relancer la démo' : 'Lancer la recherche'}
              </>
            )}
          </button>
          {running && (
            <button type="button" className="btn-outline w-full sm:w-auto" onClick={stopDemo}>
              Arrêter
            </button>
          )}
        </div>

        <FranceMap
          selectedDepartments={selectedDepts}
          leads={mapLeads}
          interactive
          height="320px"
          focusMode={
            running ? 'search' : selectedDepts.length > 0 ? 'selection' : 'idle'
          }
          onDepartmentToggle={running ? undefined : toggleDept}
          autoFitMarkers={false}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-border/80 bg-surface-elevated/60 p-4 backdrop-blur-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">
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
            {verifying && (
              <p className="mt-2 flex items-center gap-2 text-xs text-muted">
                <Loader2 className="h-3 w-3 animate-spin" />
                Vérification des emails…
              </p>
            )}
            {done && !running && (
              <p className="mt-2 text-xs text-success">
                ✓ Démo terminée — créez un compte pour scraper en vrai
              </p>
            )}
          </div>
        </div>

        <LeadTable leads={leads} lockedFields />
      </div>
    </BrowserFrame>
  )
}
