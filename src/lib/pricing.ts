export const FREE_WELCOME_CREDITS = 100

export interface PricingPlan {
  id: 'starter' | 'pro' | 'business'
  tier: string
  price: number
  originalPrice: number
  headline: string
  features: string[]
  popular?: boolean
}

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: 'starter',
    tier: 'Offre 1',
    price: 19,
    originalPrice: 29,
    headline: '10 000 leads par mois',
    features: [
      '10 000 leads avec emails / mois',
      '1 siège',
      'Exports CSV + XLSX',
      'Vérification email (vos propres clés)',
    ],
  },
  {
    id: 'pro',
    tier: 'Offre 2',
    price: 29,
    originalPrice: 49,
    headline: '100 000 leads par mois',
    popular: true,
    features: [
      '100 000 leads avec emails / mois',
      '3 sièges',
      'Exports CSV + XLSX',
      'Vérification email (vos propres clés)',
    ],
  },
  {
    id: 'business',
    tier: 'Offre 3',
    price: 39,
    originalPrice: 99,
    headline: '300 000 leads par mois',
    features: [
      '300 000 leads avec emails / mois',
      '10 sièges',
      'Exports CSV + XLSX',
      'Vérification email (vos propres clés)',
    ],
  },
]
