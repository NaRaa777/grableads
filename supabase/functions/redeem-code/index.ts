/// <reference path="../deno.d.ts" />
import 'jsr:@supabase/functions-js/edge-runtime.d.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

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

    const body = await req.json()
    const code = String(body?.code ?? '').trim().toUpperCase()

    if (!code) {
      return json({ error: 'Code requis' }, 400)
    }

    const { data: signupCode, error: codeError } = await supabase
      .from('signup_codes')
      .select('code, used_by, expires_at')
      .eq('code', code)
      .maybeSingle()

    if (codeError || !signupCode) {
      return json({ error: 'Code invalide' }, 404)
    }

    if (signupCode.used_by) {
      return json({ error: 'Code déjà utilisé' }, 409)
    }

    if (signupCode.expires_at && new Date(signupCode.expires_at) < new Date()) {
      return json({ error: 'Code expiré' }, 410)
    }

    const { data: claimed, error: claimError } = await supabase
      .from('signup_codes')
      .update({ used_by: user.id })
      .eq('code', code)
      .is('used_by', null)
      .select('code')
      .maybeSingle()

    if (claimError || !claimed) {
      return json({ error: 'Code déjà utilisé' }, 409)
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('credits')
      .eq('id', user.id)
      .single()

    const newCredits = (profile?.credits ?? 100) + 500

    await supabase
      .from('profiles')
      .update({ credits: newCredits, plan: 'starter' })
      .eq('id', user.id)

    await supabase.from('credit_transactions').insert({
      user_id: user.id,
      delta: 500,
      reason: `Code d'inscription : ${code}`,
    })

    return json({ success: true, credits: newCredits })
  } catch (err) {
    console.error('redeem-code error:', err)
    return json(
      { error: err instanceof Error ? err.message : 'Erreur serveur' },
      500,
    )
  }
})

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}
