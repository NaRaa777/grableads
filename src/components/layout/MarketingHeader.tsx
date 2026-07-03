import { Link } from 'react-router-dom'
import { Logo } from '@/components/Logo'
import { cn } from '@/lib/utils'

interface MarketingHeaderProps {
  className?: string
}

export function MarketingHeader({ className }: MarketingHeaderProps) {
  return (
    <header className={cn('sticky top-0 z-50 glass-nav', className)}>
      <div className="page-container flex items-center justify-between gap-2 py-3 sm:gap-3 sm:py-4">
        <Link to="/" className="min-w-0 shrink transition-opacity hover:opacity-90">
          <Logo size="sm" showText={false} className="sm:hidden" />
          <Logo className="hidden sm:flex" />
        </Link>
        <nav className="flex shrink-0 items-center gap-1.5 sm:gap-3">
          <Link
            to="/connexion"
            className="btn-ghost hidden px-3 py-2 text-sm md:inline-flex"
          >
            Se connecter
          </Link>
          <Link
            to="/demarrer"
            className="btn-primary whitespace-nowrap px-3.5 py-2 text-xs sm:px-5 sm:py-2.5 sm:text-sm"
          >
            Commencer
          </Link>
        </nav>
      </div>
    </header>
  )
}
