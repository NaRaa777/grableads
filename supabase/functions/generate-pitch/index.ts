/// <reference path="../deno.d.ts" />
import 'jsr:@supabase/functions-js/edge-runtime.d.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import {
  authenticateProUser,
  callAnthropic,
  corsHeaders,
  decrementAiCredit,
  json,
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

    const { data: job } = await supabase
      .from('scrape_jobs')
      .select('query')
      .eq('id', lead.job_id)
      .single()

    const secteur = job?.query ?? 'activité locale'
    const ville = lead.address?.split(',').pop()?.trim() ?? 'la région'

    const systemPrompt = `Tu rédiges des accroches de prospection B2B en français pour des commerciaux.
Renvoie UNIQUEMENT le texte de l'accroche (2-3 phrases max), sans guillemets, sans préambule.
Ton direct, personnalisé, non générique. Mentionne un fait concret sur l'entreprise.
Exemple de style : "Bonjour, j'ai remarqué que [Nom] n'a pas encore de site web alors que la plupart de vos concurrents à [ville] en ont un — je propose justement des solutions clé en main pour les [secteur], seriez-vous disponible pour un échange rapide cette semaine ?"`

    const userMessage = `Génère une accroche pour :
- Entreprise : ${lead.business_name}
- Secteur recherché : ${secteur}
- Ville / zone : ${ville}
- Site web : ${lead.website ? `oui (${lead.website})` : 'aucun site web'}
- Téléphone : ${lead.phone ?? 'non renseigné'}`

    const pitch = (await callAnthropic(systemPrompt, userMessage, 400)).trim()

    if (!pitch || pitch.length < 20) {
      return json({ error: 'Accroche générée trop courte, réessayez' }, 502)
    }

    await decrementAiCredit(
      supabase,
      user.id,
      `Accroche : ${lead.business_name}`,
    )

    const now = new Date().toISOString()
    const { error: updateError } = await supabase
      .from('leads')
      .update({ ai_pitch: pitch, ai_pitch_generated_at: now })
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
      pitch,
      ai_pitch_generated_at: now,
      ai_credits: freshProfile?.ai_credits ?? profile.ai_credits - 1,
    })
  } catch (err) {
    console.error('generate-pitch error:', err)
    return json(
      { error: err instanceof Error ? err.message : 'Erreur serveur' },
      500,
    )
  }
})
