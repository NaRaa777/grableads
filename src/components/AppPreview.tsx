import { Coins, History, LogOut, Search, Settings } from 'lucide-react'
import { Logo } from '@/components/Logo'
import { PageHeader } from '@/components/layout/PageHeader'
import { LiveDemo } from '@/components/LiveDemo'
import { cn } from '@/lib/utils'

const navItems = [
  { label: 'Recherche', icon: Search, active: true },
  { label: 'Historique', icon: History, active: false },
  { label: 'Crédits', icon: Coins, active: false },
  { label: 'Paramètres', icon: Settings, active: false },
]

export function AppPreview() {
  return (
    <div
      className="overflow-hidden rounded-3xl border border-border bg-bg shadow-[0_32px_80px_-24px_rgba(0,0,0,0.75)]"
      aria-label="Aperçu de l'application connectée"
    >
      <div className="pointer-events-none select-none border-b border-border/70 bg-surface/40">
        <div className="flex items-center justify-between gap-2 px-3 py-3 sm:px-5 sm:py-3.5">
          <Logo size="sm" showText={false} className="sm:hidden" />
          <Logo size="sm" className="hidden sm:flex" />

          <nav className="hidden items-center gap-1 md:flex" aria-hidden="true">
            {navItems.map((item) => (
              <span
                key={item.label}
                className={cn(
                  'nav-link',
                  item.active && 'nav-link-active',
                )}
              >
                {item.label}
              </span>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <span className="rounded-full border border-accent/25 bg-accent/10 px-3 py-1.5 text-xs font-semibold text-accent shadow-[0_0_20px_-6px_rgba(46,230,166,0.4)] sm:px-4 sm:text-sm">
              500
              <span className="hidden min-[400px]:inline"> crédits</span>
            </span>
            <span
              className="btn-ghost inline-flex h-10 w-10 items-center justify-center p-0"
              aria-hidden="true"
            >
              <LogOut className="h-4 w-4" />
            </span>
          </div>
        </div>
      </div>

      <div className="p-4 sm:p-6 lg:p-8">
        <div className="pointer-events-none select-none">
          <PageHeader
            title="Recherche de leads"
            description="Lancez une extraction en temps réel sur la France entière."
          >
            <div className="card-premium flex items-center gap-3 border-accent/20 bg-accent/5 px-4 py-3 shadow-[0_0_32px_-12px_rgba(46,230,166,0.25)]">
              <Coins className="h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
                  Solde crédits
                </p>
                <p className="font-display text-xl font-bold text-accent">500</p>
              </div>
            </div>
          </PageHeader>
        </div>

        <div className="mt-5 sm:mt-8">
          <LiveDemo />
        </div>
      </div>

      <div
        className="pointer-events-none select-none border-t border-border/80 bg-surface/85 md:hidden"
        aria-hidden="true"
      >
        <div className="flex">
          {navItems.map((item) => (
            <span
              key={item.label}
              className={cn(
                'bottom-nav-item',
                item.active && 'bottom-nav-item-active',
              )}
            >
              <item.icon className="h-5 w-5" />
              <span>{item.label}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
