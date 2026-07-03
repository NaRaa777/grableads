import { useEffect, useState } from 'react'
import { Download, Loader2 } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/hooks/useAuth'
import { PageHeader } from '@/components/layout/PageHeader'
import { formatDate } from '@/lib/utils'
import { getDepartmentLabel } from '@/lib/departments'
import { exportLeadsCsv } from '@/lib/export'
import type { ScrapeJob, Lead } from '@/types/database'

export function HistoriquePage() {
  const { user } = useAuth()
  const [jobs, setJobs] = useState<ScrapeJob[]>([])
  const [loading, setLoading] = useState(true)
  const [exporting, setExporting] = useState<string | null>(null)

  useEffect(() => {
    if (!user) return
    supabase
      .from('scrape_jobs')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        setJobs(data ?? [])
        setLoading(false)
      })
  }, [user])

  const reExport = async (jobId: string) => {
    setExporting(jobId)
    const { data } = await supabase
      .from('leads')
      .select('*')
      .eq('job_id', jobId)
    if (data) exportLeadsCsv(data as Lead[], `grabeleads-${jobId.slice(0, 8)}.csv`)
    setExporting(null)
  }

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <Loader2 className="h-8 w-8 animate-spin text-accent" />
      </div>
    )
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      <PageHeader
        title="Historique"
        description="Vos recherches passées et exports"
      />

      {jobs.length === 0 ? (
        <div className="card-premium p-12 text-center text-muted sm:p-16">
          Aucune recherche pour le moment
        </div>
      ) : (
        <div className="space-y-3">
          {jobs.map((job) => (
            <div
              key={job.id}
              className="card-premium flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
            >
              <div className="min-w-0">
                <p className="font-medium">{job.query}</p>
                <p className="mt-1 text-sm text-muted">
                  {job.departements
                    .slice(0, 3)
                    .map(getDepartmentLabel)
                    .join(', ')}
                  {job.departements.length > 3 &&
                    ` +${job.departements.length - 3}`}
                </p>
                <p className="mt-1.5 text-xs text-muted">
                  {formatDate(job.created_at)} · {job.leads_found} leads ·{' '}
                  <span
                    className={
                      job.status === 'done'
                        ? 'font-medium text-success'
                        : job.status === 'failed'
                          ? 'font-medium text-red-400'
                          : 'font-medium text-accent'
                    }
                  >
                    {job.status === 'done'
                      ? 'Terminé'
                      : job.status === 'failed'
                        ? 'Échoué'
                        : 'En cours'}
                  </span>
                </p>
              </div>
              <button
                type="button"
                className="btn-outline shrink-0 text-xs"
                onClick={() => reExport(job.id)}
                disabled={exporting === job.id || job.leads_found === 0}
              >
                {exporting === job.id ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Download className="h-3.5 w-3.5" />
                )}
                Ré-exporter
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
