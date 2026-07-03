import { Link, NavLink, Outlet } from 'react-router-dom'
import { History, Coins, Settings, LogOut, Search } from 'lucide-react'
import { Logo } from '@/components/Logo'
import { useAuth } from '@/hooks/useAuth'
import { useAppSession } from '@/hooks/useAppSession'
import { formatCredits, cn } from '@/lib/utils'

const navItems = [
  { to: '/app', label: 'Recherche', end: true, icon: Search },
  { to: '/app/historique', label: 'Historique', icon: History },
  { to: '/app/credits', label: 'Crédits', icon: Coins },
  { to: '/app/parametres', label: 'Paramètres', icon: Settings },
]

export function AppLayout() {
  const { profile, signOut } = useAuth()
  useAppSession()

  return (
    <div className="mesh-bg min-h-screen">
      <header className="sticky top-0 z-50 glass-nav">
        <div className="page-container flex items-center justify-between gap-3 py-3 sm:py-3.5">
          <Link to="/app" className="shrink-0 transition-opacity hover:opacity-90">
            <Logo size="sm" />
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn('nav-link', isActive && 'nav-link-active')
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <Link
              to="/app/credits"
              className="rounded-full border border-accent/25 bg-accent/10 px-3 py-1.5 text-xs font-semibold text-accent shadow-[0_0_20px_-6px_rgba(46,230,166,0.4)] transition-[box-shadow,transform] hover:-translate-y-px sm:px-4 sm:text-sm"
            >
              {formatCredits(profile?.credits ?? 0)}
              <span className="hidden min-[400px]:inline"> crédits</span>
            </Link>
            <button
              type="button"
              onClick={() => signOut()}
              className="btn-ghost h-10 w-10 p-0"
              aria-label="Déconnexion"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="page-container app-main-pad py-5 sm:py-8">
        <Outlet />
      </main>

      <nav className="bottom-nav" aria-label="Navigation principale">
        <div className="flex">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn('bottom-nav-item', isActive && 'bottom-nav-item-active')
              }
            >
              <item.icon className="h-5 w-5" aria-hidden="true" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
