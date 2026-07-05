import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Pill } from './Pill'

interface PricingCardProps {
  tier: string
  price: number
  originalPrice: number
  headline: string
  features: string[]
  popular?: boolean
  ctaLabel?: string
  onSelect?: () => void
}

export function PricingCard({
  tier,
  price,
  originalPrice,
  headline,
  features,
  popular,
  ctaLabel = 'Commencer',
  onSelect,
}: PricingCardProps) {
  return (
    <div className="relative flex h-full flex-col pt-4">
      {popular && (
        <Pill
          variant="accent"
          className="absolute left-6 top-0 z-10 whitespace-nowrap text-[10px] font-bold tracking-wide shadow-sm"
        >
          LE PLUS POPULAIRE
        </Pill>
      )}

      <div
        className={cn(
          'card-premium relative flex flex-1 flex-col p-6 sm:p-8',
          popular && 'card-glow border-accent/40 ring-1 ring-accent/20',
        )}
      >
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
          GrabLeads {tier}
        </p>
        <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-accent">
          Prix early access
        </p>

        <div className="mt-6 flex items-start justify-between gap-3">
          <div className="flex items-baseline gap-1">
            <span className="font-display text-4xl font-bold tracking-tight">
              {price} €
            </span>
            <span className="text-sm text-muted">/mois</span>
          </div>
          <span className="rounded-full bg-surface-2 px-2.5 py-1 text-xs text-muted line-through">
            {originalPrice} €
          </span>
        </div>

        <p className="mt-5 font-display text-lg font-bold leading-snug sm:text-xl">
          {headline}
        </p>

        <ul className="mt-6 flex-1 space-y-3.5">
          {features.map((f) => (
            <li key={f} className="flex items-start gap-3 text-sm text-muted">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent/10">
                <Check className="h-3 w-3 text-accent" />
              </span>
              {f}
            </li>
          ))}
        </ul>

        <button
          type="button"
          className={cn(
            'mt-8 w-full min-h-12 rounded-xl px-5 py-3 text-sm font-semibold transition-transform touch-manipulation',
            popular ? 'btn-primary' : 'btn-outline',
          )}
          onClick={onSelect}
        >
          {ctaLabel}
        </button>
      </div>
    </div>
  )
}
