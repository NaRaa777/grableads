import { useMemo, useState } from 'react'
import {
  Check,
  Download,
  Filter,
  Loader2,
  Lock,
  Search,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Lead, EmailStatus } from '@/types/database'
import { exportLeadsCsv } from '@/lib/export'
import { PaywallModal } from './PaywallModal'

interface LeadTableProps {
  leads: Lead[]
  showActions?: boolean
  compact?: boolean
  lockedFields?: boolean
  animateRows?: boolean
  onExport?: () => void
}

const statusLabel: Record<EmailStatus, string> = {
  pending: 'En attente',
  checking: 'Vérification',
  verified: 'Vérifié',
  invalid: 'Invalide',
}

function StatusBadge({ status }: { status: EmailStatus }) {
  if (status === 'verified') {
    return (
      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-success-bg px-2.5 py-0.5 text-xs font-medium text-success">
        <Check className="h-3 w-3" /> ✓ Vérifié
      </span>
    )
  }
  if (status === 'invalid') {
    return (
      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-red-500/15 px-2.5 py-0.5 text-xs font-medium text-red-400">
        Invalide
      </span>
    )
  }
  if (status === 'checking' || status === 'pending') {
    return (
      <span className="inline-flex shrink-0 items-center gap-1.5 text-xs text-muted">
        <Loader2 className="h-3 w-3 animate-spin" />
        {statusLabel[status]}
      </span>
    )
  }
  return (
    <span className="shrink-0 text-xs text-muted">{statusLabel[status]}</span>
  )
}

function LockedCell({
  value,
  label,
  onUnlock,
  fullWidth,
}: {
  value: string | null | undefined
  label: string
  onUnlock: (field: string) => void
  fullWidth?: boolean
}) {
  if (!value) {
    return <span className="text-muted">—</span>
  }

  return (
    <button
      type="button"
      onClick={() => onUnlock(label)}
      className={cn(
        'group flex items-center gap-2 text-left text-sm text-muted transition-colors hover:text-accent',
        fullWidth ? 'w-full' : 'w-full min-w-0 max-w-[200px]',
      )}
      title="Cliquez pour débloquer"
    >
      <span className="min-w-0 flex-1 overflow-hidden">
        <span className="inline-block max-w-full px-2 blur-[3px] select-none whitespace-nowrap transition-[filter] group-hover:blur-[4px]">
          {value}
        </span>
      </span>
      <Lock className="h-3.5 w-3.5 shrink-0 text-accent opacity-70 group-hover:opacity-100" />
    </button>
  )
}

function LeadMobileCard({
  lead,
  lockedFields,
  showContactColumns,
  onUnlock,
}: {
  lead: Lead
  lockedFields: boolean
  showContactColumns: boolean
  onUnlock: (field: string) => void
}) {
  return (
    <div className="rounded-2xl border border-border/80 bg-surface-elevated/50 p-4">
      <div className="flex items-start justify-between gap-3">
        <p className="min-w-0 flex-1 font-medium leading-snug">
          {lead.business_name}
        </p>
        <StatusBadge status={lead.email_status} />
      </div>

      {showContactColumns && lockedFields && (
        <dl className="mt-3 space-y-2.5 border-t border-border pt-3">
          {[
            { key: 'email', label: 'Email', value: lead.email },
            { key: 'numéro', label: 'Téléphone', value: lead.phone },
            { key: 'site web', label: 'Site', value: lead.website },
          ].map((row) => (
            <div key={row.label} className="flex items-center justify-between gap-3">
              <dt className="shrink-0 text-xs font-medium uppercase tracking-wider text-muted">
                {row.label}
              </dt>
              <dd className="min-w-0 flex-1 text-right">
                <LockedCell
                  value={row.value}
                  label={row.key}
                  onUnlock={onUnlock}
                  fullWidth
                />
              </dd>
            </div>
          ))}
        </dl>
      )}

      {showContactColumns && !lockedFields && lead.email && (
        <p className="mt-2 truncate text-sm text-muted">{lead.email}</p>
      )}
    </div>
  )
}

export function LeadTable({
  leads,
  showActions = true,
  compact = false,
  lockedFields = false,
  animateRows = true,
  onExport,
}: LeadTableProps) {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<EmailStatus | 'all'>('all')
  const [showFilters, setShowFilters] = useState(false)
  const [paywallOpen, setPaywallOpen] = useState(false)
  const [paywallField, setPaywallField] = useState('')

  const showContactColumns = !compact || lockedFields

  const filtered = useMemo(() => {
    return leads.filter((l) => {
      const matchSearch =
        !search ||
        l.business_name.toLowerCase().includes(search.toLowerCase()) ||
        (l.email?.toLowerCase().includes(search.toLowerCase()) ?? false)
      const matchStatus =
        statusFilter === 'all' || l.email_status === statusFilter
      return matchSearch && matchStatus
    })
  }, [leads, search, statusFilter])

  const openPaywall = (field: string) => {
    setPaywallField(field)
    setPaywallOpen(true)
  }

  const handleExport = () => {
    if (lockedFields) {
      openPaywall('export CSV')
      return
    }
    if (onExport) onExport()
    else exportLeadsCsv(filtered)
  }

  const colCount = 1 + (showContactColumns ? (lockedFields ? 3 : 1) : 0) + 1

  return (
    <div className="space-y-3">
      <PaywallModal
        open={paywallOpen}
        onOpenChange={setPaywallOpen}
        field={paywallField}
      />

      {showActions && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
            Résultats
          </h3>
          <div className="grid grid-cols-2 gap-2 sm:flex">
            <button
              type="button"
              className="btn-outline justify-center text-xs"
              onClick={() => setShowFilters(!showFilters)}
            >
              <Filter className="h-3.5 w-3.5" />
              Filtrer
            </button>
            <button
              type="button"
              className="btn-primary justify-center text-xs"
              onClick={handleExport}
              disabled={filtered.length === 0}
            >
              {lockedFields ? (
                <Lock className="h-3.5 w-3.5" />
              ) : (
                <Download className="h-3.5 w-3.5" />
              )}
              <span className="hidden min-[400px]:inline">Exporter </span>CSV
            </button>
          </div>
        </div>
      )}

      {showFilters && (
        <div className="flex flex-col gap-2 rounded-2xl border border-border/80 bg-surface-elevated/50 p-3 sm:flex-row">
          <div className="input-field flex h-11 flex-1 items-center gap-2.5 px-3 py-0">
            <Search className="h-4 w-4 shrink-0 text-muted" />
            <input
              type="search"
              placeholder="Rechercher…"
              className="min-w-0 flex-1 border-0 bg-transparent text-sm outline-none placeholder:text-muted"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="input-field sm:max-w-[180px]"
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as EmailStatus | 'all')
            }
          >
            <option value="all">Tous les statuts</option>
            <option value="verified">Vérifié</option>
            <option value="checking">Vérification</option>
            <option value="pending">En attente</option>
            <option value="invalid">Invalide</option>
          </select>
        </div>
      )}

      {/* Mobile — cartes */}
      <div className="space-y-3 md:hidden">
        {filtered.length === 0 ? (
          <div className="rounded-xl border border-border px-4 py-10 text-center text-sm text-muted">
            Aucun lead pour le moment
          </div>
        ) : (
          filtered.map((lead) => (
            <LeadMobileCard
              key={lead.id}
              lead={lead}
              lockedFields={lockedFields}
              showContactColumns={showContactColumns}
              onUnlock={openPaywall}
            />
          ))
        )}
      </div>

      {/* Desktop — tableau */}
      <div className="hidden overflow-hidden rounded-2xl border border-border/80 bg-surface/40 md:block">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="border-b border-border/80 bg-surface-elevated/80 text-[11px] uppercase tracking-[0.12em] text-muted">
              <th className="px-3 py-2.5 font-medium">Entreprise</th>
              {showContactColumns && (
                <>
                  <th className="min-w-[150px] px-3 py-2.5 font-medium">
                    Email
                    {lockedFields && (
                      <Lock className="ml-1 inline h-3 w-3 text-accent" />
                    )}
                  </th>
                  {lockedFields && (
                    <>
                      <th className="min-w-[130px] px-3 py-2.5 font-medium">
                        Téléphone
                        <Lock className="ml-1 inline h-3 w-3 text-accent" />
                      </th>
                      <th className="min-w-[150px] px-3 py-2.5 font-medium">
                        Site
                        <Lock className="ml-1 inline h-3 w-3 text-accent" />
                      </th>
                    </>
                  )}
                </>
              )}
              <th className="px-3 py-2.5 font-medium">Statut</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={colCount}
                  className="px-3 py-8 text-center text-muted"
                >
                  Aucun lead pour le moment
                </td>
              </tr>
            ) : (
              filtered.map((lead, i) => (
                <tr
                  key={lead.id}
                  className={cn(
                    'border-b border-border/50 transition-colors hover:bg-surface-2/50',
                    animateRows && 'fade-in-up',
                  )}
                  style={animateRows ? { animationDelay: `${i * 40}ms` } : undefined}
                >
                  <td className="max-w-[180px] truncate px-3 py-2.5 font-medium">
                    {lead.business_name}
                  </td>
                  {showContactColumns && (
                    <>
                      <td className="min-w-[150px] px-3 py-2.5">
                        {lockedFields ? (
                          <LockedCell
                            value={lead.email}
                            label="email"
                            onUnlock={openPaywall}
                          />
                        ) : (
                          <span className="max-w-[160px] truncate text-muted">
                            {lead.email ?? '—'}
                          </span>
                        )}
                      </td>
                      {lockedFields && (
                        <>
                          <td className="min-w-[130px] px-3 py-2.5">
                            <LockedCell
                              value={lead.phone}
                              label="numéro"
                              onUnlock={openPaywall}
                            />
                          </td>
                          <td className="min-w-[150px] px-3 py-2.5">
                            <LockedCell
                              value={lead.website}
                              label="site web"
                              onUnlock={openPaywall}
                            />
                          </td>
                        </>
                      )}
                    </>
                  )}
                  <td className="px-3 py-2.5">
                    <StatusBadge status={lead.email_status} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {lockedFields && filtered.length > 0 && (
        <p className="text-center text-xs text-muted">
          <Lock className="mr-1 inline h-3 w-3 text-accent" />
          Touchez une coordonnée floutée pour débloquer l&apos;accès
        </p>
      )}
    </div>
  )
}
