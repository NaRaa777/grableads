/// <reference path="../deno.d.ts" />

export const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type',
}

export function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}

const PRO_PLANS = ['pro', 'enterprise', 'business']

export function isProPlan(plan: string): boolean {
  return PRO_PLANS.includes(plan)
}

// deno-lint-ignore no-explicit-any
export async function authenticateProUser(supabase: any, authHeader: string | null) {
  if (!authHeader) {
    return { error: json({ error: 'Non autorisé' }, 401) }
  }

  const token = authHeader.replace('Bearer ', '')
  const { data: { user }, error: userError } = await supabase.auth.getUser(token)

  if (userError || !user) {
    return { error: json({ error: 'Non autorisé' }, 401) }
  }

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('id, plan, ai_credits')
    .eq('id', user.id)
    .single()

  if (profileError || !profile) {
    return { error: json({ error: 'Profil introuvable' }, 404) }
  }

  if (!isProPlan(profile.plan)) {
    return {
      error: json(
        { error: "Fonctionnalité réservée à l'offre Pro" },
        403,
      ),
    }
  }

  if (profile.ai_credits < 1) {
    return { error: json({ error: 'Crédits IA épuisés' }, 402) }
  }

  return { user, profile }
}

// deno-lint-ignore no-explicit-any
export async function decrementAiCredit(supabase: any, userId: string, reason: string) {
  const { data: profile } = await supabase
    .from('profiles')
    .select('ai_credits')
    .eq('id', userId)
    .single()

  if (!profile || profile.ai_credits < 1) {
    throw new Error('Crédits IA épuisés')
  }

  await supabase
    .from('profiles')
    .update({ ai_credits: profile.ai_credits - 1 })
    .eq('id', userId)
}

export async function callAnthropic(
  system: string,
  userMessage: string,
  maxTokens = 300,
): Promise<string> {
  const apiKey = Deno.env.get('ANTHROPIC_API_KEY')
  if (!apiKey) {
    throw new Error('ANTHROPIC_API_KEY non configurée')
  }

  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-6',
      max_tokens: maxTokens,
      system,
      messages: [{ role: 'user', content: userMessage }],
    }),
  })

  if (!res.ok) {
    const errText = await res.text()
    console.error('Anthropic error:', errText)
    throw new Error('Erreur API IA')
  }

  const data = await res.json()
  const block = data.content?.[0]
  if (!block || block.type !== 'text') {
    throw new Error('Réponse IA invalide')
  }
  return block.text as string
}

export function parseJsonFromText<T>(text: string): T {
  const trimmed = text.trim()
  const jsonMatch = trimmed.match(/\{[\s\S]*\}/)
  if (!jsonMatch) {
    throw new Error('Impossible de parser la réponse JSON de l\'IA')
  }
  return JSON.parse(jsonMatch[0]) as T
}
