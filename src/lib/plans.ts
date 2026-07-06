import type { Plan } from '@/types/database'

/** Offre Pro (Tier 2) — accès aux fonctionnalités IA */
export function isProPlan(plan: Plan | string | null | undefined): boolean {
  return plan === 'pro' || plan === 'enterprise' || plan === 'business'
}

export function planLabel(plan: Plan | string | null | undefined): string {
  if (!plan || plan === 'free') return 'Gratuit'
  if (plan === 'starter') return 'Offre 1'
  if (plan === 'pro') return 'Offre Pro'
  if (plan === 'enterprise' || plan === 'business') return 'Offre 3'
  return String(plan)
}
