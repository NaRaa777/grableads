import { supabase } from '@/lib/supabase'

async function getToken() {
  const { data } = await supabase.auth.getSession()
  return data.session?.access_token
}

export async function invokeScoreLead(leadId: string) {
  const token = await getToken()
  const res = await supabase.functions.invoke('score-lead', {
    body: { lead_id: leadId },
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  })

  if (res.error) {
    throw new Error(res.error.message || 'Erreur lors du scoring')
  }
  if (res.data?.error) {
    throw new Error(String(res.data.error))
  }
  return res.data as {
    score: number
    reason: string
    ai_credits: number
  }
}

export async function invokeGeneratePitch(leadId: string) {
  const token = await getToken()
  const res = await supabase.functions.invoke('generate-pitch', {
    body: { lead_id: leadId },
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  })

  if (res.error) {
    throw new Error(res.error.message || 'Erreur lors de la génération')
  }
  if (res.data?.error) {
    throw new Error(String(res.data.error))
  }
  return res.data as {
    pitch: string
    ai_pitch_generated_at: string
    ai_credits: number
  }
}

export function scoreBadgeVariant(
  score: number | null,
): 'high' | 'mid' | 'low' | 'none' {
  if (score == null) return 'none'
  if (score > 70) return 'high'
  if (score >= 40) return 'mid'
  return 'low'
}
