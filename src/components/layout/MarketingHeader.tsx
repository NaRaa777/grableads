import { Link } from 'react-router-dom'
import { Logo } from '@/components/Logo'
import { cn } from '@/lib/utils'

interface MarketingHeaderProps {
  className?: string
}

export function MarketingHeader({ className }: MarketingHeaderProps) {
  return (
    <header className={cn('sticky top-0 z-50 glass-nav', className)}>
      <div className="page-container flex items-center justify-between gap-3 py-3.5 sm:py-4">
        <Link to="/" className="shrink-0 transition-opacity hover:opacity-90">
          <Logo size="sm" className="sm:hidden" />
          <Logo className="hidden sm:flex" />
        </Link>
        <nav className="flex items-center gap-2 sm:gap-3">
          <Link
            to="/connexion"
            className="btn-ghost hidden px-3 py-2 text-sm min-[420px]:inline-flex"
          >
            Se connecter
          </Link>
          <Link
            to="/connexion"
            className="rounded-lg px-2.5 py-2 text-xs font-medium text-muted transition-colors hover:text-text min-[420px]:hidden"
          >
            Connexion
          </Link>
          <Link to="/demarrer" className="btn-primary px-4 py-2.5 text-xs sm:px-5 sm:text-sm">
            Commencer
          </Link>
        </nav>
      </div>
    </header>
  )
}
