import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Logo } from '@/components/Logo'
import { scrollToHash, scrollToTop } from '@/lib/scroll'
import { cn } from '@/lib/utils'

const linkClass = 'text-muted transition-colors hover:text-text'

function FooterAnchor({
  href,
  onNavigate,
  children,
}: {
  href: string
  onNavigate: (e: React.MouseEvent<HTMLAnchorElement>) => void
  children: React.ReactNode
}) {
  return (
    <a href={href} onClick={onNavigate} className={linkClass}>
      {children}
    </a>
  )
}

export function MarketingFooter() {
  const location = useLocation()
  const navigate = useNavigate()

  const goToDemo = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    if (location.pathname === '/') {
      scrollToHash('demo')
      return
    }
    navigate({ pathname: '/', hash: '#demo' })
  }

  const goToDemarrer = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    if (location.pathname === '/demarrer') {
      scrollToTop()
      return
    }
    navigate('/demarrer')
  }

  return (
    <footer>
      <div className="page-container section-pad-sm pt-12">
        <div className="grid grid-cols-2 gap-10 sm:grid-cols-4">
          <div className="col-span-2 sm:col-span-1">
            <Logo />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
              Des listes de leads qualifiés, sans le travail à la main.
            </p>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
              Produit
            </p>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <FooterAnchor href="/#demo" onNavigate={goToDemo}>
                  Démo live
                </FooterAnchor>
              </li>
              <li>
                <FooterAnchor href="/demarrer" onNavigate={goToDemarrer}>
                  Tarifs
                </FooterAnchor>
              </li>
              <li>
                <FooterAnchor href="/demarrer" onNavigate={goToDemarrer}>
                  Commencer
                </FooterAnchor>
              </li>
            </ul>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
              Compte
            </p>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/connexion" className={linkClass}>
                  Se connecter
                </Link>
              </li>
              <li>
                <Link to="/inscription" className={linkClass}>
                  Créer un compte
                </Link>
              </li>
              <li>
                <a href="mailto:contact@grableads.fr" className={linkClass}>
                  Contact
                </a>
              </li>
            </ul>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <p className="text-sm leading-relaxed text-muted">
              Données professionnelles publiques · Prospection B2B avec
              désinscription à tout moment
            </p>
            <Link
              to="/confidentialite"
              className={cn(
                'mt-3 inline-flex text-sm font-medium text-accent transition-opacity hover:opacity-80',
              )}
            >
              Politique de confidentialité →
            </Link>
          </div>
        </div>
        <p className="mt-12 text-center text-xs text-muted/80">
          GrabLeads © 2026 · Tous droits réservés
        </p>
      </div>
    </footer>
  )
}
