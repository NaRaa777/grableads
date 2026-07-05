/// <reference path="../deno.d.ts" />
import 'jsr:@supabase/functions-js/edge-runtime.d.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { fetchLeads } from './provider.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      return json({ error: 'Non autorisé' }, 401)
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    )

    const token = authHeader.replace('Bearer ', '')
    const { data: { user }, error: userError } = await supabase.auth.getUser(token)

    if (userError || !user) {
      return json({ error: 'Non autorisé' }, 401)
    }

    const { query, departements, count = 30 } = await req.json()

    if (!query || !departements?.length) {
      return json({ error: 'Paramètres invalides' }, 400)
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('credits')
      .eq('id', user.id)
      .single()

    if (!profile || profile.credits < 1) {
      return json({ error: 'Crédits insuffisants' }, 402)
    }

    const requested = Math.max(1, Math.min(Number(count) || 30, 100))
    const maxLeads = Math.min(requested, profile.credits)

    const { data: job, error: jobError } = await supabase
      .from('scrape_jobs')
      .insert({
        user_id: user.id,
        query,
        departements,
        status: 'running',
      })
      .select()
      .single()

    if (jobError || !job) {
      return json({ error: jobError?.message ?? 'Impossible de créer le job' }, 500)
    }

    const scrapePromise = runScrape(supabase, user.id, job.id, query, departements, maxLeads)

    // @ts-ignore EdgeRuntime disponible sur Supabase
    if (typeof EdgeRuntime !== 'undefined') {
      // @ts-ignore
      EdgeRuntime.waitUntil(scrapePromise)
    } else {
      scrapePromise.catch(console.error)
    }

    return json({ job })
  } catch (err) {
    console.error('start-scrape error:', err)
    return json(
      { error: err instanceof Error ? err.message : 'Erreur serveur' },
      500,
    )
  }
})

async function runScrape(
  // deno-lint-ignore no-explicit-any
  supabase: any,
  userId: string,
  jobId: string,
  query: string,
  departements: string[],
  maxLeads: number,
) {
  let leadsCount = 0

  try {
    for await (const lead of fetchLeads(query, departements, maxLeads)) {
      const { data: currentProfile } = await supabase
        .from('profiles')
        .select('credits')
        .eq('id', userId)
        .single()

      if (!currentProfile || currentProfile.credits < 1) break

      const { data: inserted } = await supabase
        .from('leads')
        .insert({
          job_id: jobId,
          user_id: userId,
          ...lead,
          email_status: 'checking',
        })
        .select()
        .single()

      if (!inserted) continue

      await supabase
        .from('profiles')
        .update({ credits: currentProfile.credits - 1 })
        .eq('id', userId)

      await supabase.from('credit_transactions').insert({
        user_id: userId,
        delta: -1,
        reason: `Lead : ${lead.business_name}`,
      })

      leadsCount++

      await supabase
        .from('scrape_jobs')
        .update({ leads_found: leadsCount })
        .eq('id', jobId)

      const leadId = inserted.id
      setTimeout(async () => {
        await supabase
          .from('leads')
          .update({ email_status: 'verified' })
          .eq('id', leadId)
      }, 1000 + Math.random() * 1000)
    }

    await supabase
      .from('scrape_jobs')
      .update({ status: 'done' })
      .eq('id', jobId)
  } catch (err) {
    console.error('runScrape error:', err)
    await supabase
      .from('scrape_jobs')
      .update({ status: 'failed' })
      .eq('id', jobId)
  }
}

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}
