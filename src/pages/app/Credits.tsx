import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/hooks/useAuth'
import { PricingCard } from '@/components/PricingCard'
import { PageHeader } from '@/components/layout/PageHeader'
import { PRICING_PLANS } from '@/lib/pricing'
import { formatCredits, formatDate } from '@/lib/utils'
import type { CreditTransaction } from '@/types/database'

export function CreditsPage() {
  const { user, profile, refreshProfile } = useAuth()
  const [transactions, setTransactions] = useState<CreditTransaction[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    refreshProfile()
    supabase
      .from('credit_transactions')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(20)
      .then(({ data }) => {
        setTransactions(data ?? [])
        setLoading(false)
      })
  }, [user, refreshProfile])

  const handleUpgrade = (planId: string) => {
    alert(
      `Checkout Stripe pour l'offre ${planId} — branchement prévu en étape 2.`,
    )
  }

  return (
    <div className="space-y-8 sm:space-y-10">
      <PageHeader
        title="Crédits"
        description="1 crédit = 1 lead avec email"
      />

      <div className="card-premium card-glow p-6 sm:p-10">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
          Solde actuel
        </p>
        <p className="mt-3 font-display text-5xl font-bold text-gradient-accent">
          {formatCredits(profile?.credits ?? 0)}
        </p>
        <p className="mt-2 text-sm text-muted">
          Plan :{' '}
          <span className="font-medium capitalize text-text">
            {profile?.plan ?? 'free'}
          </span>
        </p>
      </div>

      <div>
        <h2 className="font-display text-xl font-bold sm:text-2xl">
          Passer à un plan
        </h2>
        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          {PRICING_PLANS.map((plan) => (
            <PricingCard
              key={plan.id}
              tier={plan.tier}
              price={plan.price}
              originalPrice={plan.originalPrice}
              headline={plan.headline}
              features={plan.features}
              popular={plan.popular}
              ctaLabel="Choisir ce plan"
              onSelect={() => handleUpgrade(plan.id)}
            />
          ))}
        </div>
      </div>

      <div>
        <h2 className="font-display text-xl font-bold sm:text-2xl">Historique</h2>
        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="h-7 w-7 animate-spin text-accent" />
          </div>
        ) : transactions.length === 0 ? (
          <div className="card-premium mt-4 p-10 text-center text-muted">
            Aucune transaction
          </div>
        ) : (
          <div className="mt-4 space-y-2">
            {transactions.map((tx) => (
              <div
                key={tx.id}
                className="flex items-center justify-between rounded-2xl border border-border/80 bg-surface/60 px-4 py-3.5 backdrop-blur-sm sm:px-5"
              >
                <div className="min-w-0 pr-4">
                  <p className="truncate text-sm font-medium">{tx.reason}</p>
                  <p className="mt-0.5 text-xs text-muted">
                    {formatDate(tx.created_at)}
                  </p>
                </div>
                <span
                  className={
                    tx.delta >= 0
                      ? 'shrink-0 font-semibold text-success'
                      : 'shrink-0 font-semibold text-red-400'
                  }
                >
                  {tx.delta >= 0 ? '+' : ''}
                  {formatCredits(tx.delta)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <p className="text-center text-sm text-muted">
        <Link to="/demarrer" className="font-medium text-accent hover:underline">
          Voir toutes les offres →
        </Link>
      </p>
    </div>
  )
}
