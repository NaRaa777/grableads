import Papa from 'papaparse'
import * as XLSX from 'xlsx'
import type { Lead } from '@/types/database'
import { getDepartmentLabel } from '@/lib/departments'

function leadToRow(lead: Lead, includeAi = false) {
  const row: Record<string, string | number> = {
    Entreprise: lead.business_name,
    Email: lead.email ?? '',
    Téléphone: lead.phone ?? '',
    Site: lead.website ?? '',
    Adresse: lead.address ?? '',
    Département: getDepartmentLabel(lead.departement_code),
    'Statut email':
      lead.email_status === 'verified'
        ? 'Vérifié'
        : lead.email_status === 'invalid'
          ? 'Invalide'
          : lead.email_status === 'checking'
            ? 'Vérification'
            : 'En attente',
  }
  if (includeAi) {
    row['Score IA'] = lead.ai_score ?? ''
    row['Raison score'] = lead.ai_score_reason ?? ''
    row['Accroche IA'] = lead.ai_pitch ?? ''
  }
  return row
}

export function exportLeadsCsv(
  leads: Lead[],
  filename = 'grableads-leads.csv',
  includeAi = false,
) {
  const csv = Papa.unparse(leads.map((l) => leadToRow(l, includeAi)))
  downloadBlob(new Blob([csv], { type: 'text/csv;charset=utf-8;' }), filename)
}

export function exportLeadsXlsx(
  leads: Lead[],
  filename = 'grableads-leads.xlsx',
  includeAi = false,
) {
  const ws = XLSX.utils.json_to_sheet(leads.map((l) => leadToRow(l, includeAi)))
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'Leads')
  XLSX.writeFile(wb, filename)
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
