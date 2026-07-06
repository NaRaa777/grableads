/// <reference path="../deno.d.ts" />
import 'jsr:@supabase/functions-js/edge-runtime.d.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import {
  authenticateProUser,
  callAnthropic,
  corsHeaders,
  decrementAiCredit,
  json,
  parseJsonFromText,
} from '../_shared/ai.ts'

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    )

    const auth = await authenticateProUser(
      supabase,
      req.headers.get('Authorization'),
    )
    if (auth.error) return auth.error
    const { user, profile } = auth

    const { lead_id: leadId } = await req.json()
    if (!leadId) {
      return json({ error: 'lead_id requis' }, 400)
    }

    const { data: lead, error: leadError } = await supabase
      .from('leads')
      .select('*')
      .eq('id', leadId)
      .eq('user_id', user.id)
      .single()

    if (leadError || !lead) {
      return json({ error: 'Lead introuvable' }, 404)
    }

    const systemPrompt = `Tu es un expert en prospection B2B pour des PME françaises.
Analyse le lead et renvoie UNIQUEMENT un objet JSON valide (sans markdown) avec cette structure exacte :
{"score": <nombre entre 0 et 100>, "reason": "<phrase courte en français expliquant le score>"}

Critères de scoring :
- Absence de site web = signal positif fort (besoin potentiel de visibilité en ligne)
- Peu ou pas d'avis Google = signal positif (moins de concurrence digitale)
- Email invalide ou absent = signal négatif (probablement injoignable)
- Site web très abouti / présence digitale forte = signal négatif (a déjà de la visibilité, moins susceptible d'avoir besoin d'aide)
- Email vérifié = léger signal positif (joignable)

Le score reflète le potentiel de conversion pour une agence web / marketing digital.`

    const userMessage = `Lead à scorer :
- Entreprise : ${lead.business_name}
- Site web : ${lead.website ?? 'aucun'}
- Téléphone : ${lead.phone ?? 'non renseigné'}
- Adresse : ${lead.address ?? 'non renseignée'}
- Statut email : ${lead.email_status}
- Email : ${lead.email ?? 'non renseigné'}`

    const raw = await callAnthropic(systemPrompt, userMessage, 300)

    let parsed: { score: number; reason: string }
    try {
      parsed = parseJsonFromText<{ score: number; reason: string }>(raw)
    } catch {
      return json(
        { error: 'Réponse IA illisible, réessayez' },
        502,
      )
    }

    const score = Math.max(0, Math.min(100, Math.round(Number(parsed.score))))
    const reason = String(parsed.reason ?? '').slice(0, 500)

    if (!reason) {
      return json({ error: 'Réponse IA incomplète' }, 502)
    }

    await decrementAiCredit(
      supabase,
      user.id,
      `Score : ${lead.business_name}`,
    )

    const { error: updateError } = await supabase
      .from('leads')
      .update({ ai_score: score, ai_score_reason: reason })
      .eq('id', leadId)

    if (updateError) {
      return json({ error: updateError.message }, 500)
    }

    const { data: freshProfile } = await supabase
      .from('profiles')
      .select('ai_credits')
      .eq('id', user.id)
      .single()

    return json({
      score,
      reason,
      ai_credits: freshProfile?.ai_credits ?? profile.ai_credits - 1,
    })
  } catch (err) {
    console.error('score-lead error:', err)
    return json(
      { error: err instanceof Error ? err.message : 'Erreur serveur' },
      500,
    )
  }
})
