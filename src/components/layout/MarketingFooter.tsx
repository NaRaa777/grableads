import { Link } from 'react-router-dom'
import { Logo } from '@/components/Logo'

export function MarketingFooter() {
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
                <a href="/#demo" className="text-muted transition-colors hover:text-text">
                  Démo live
                </a>
              </li>
              <li>
                <Link to="/demarrer" className="text-muted transition-colors hover:text-text">
                  Tarifs
                </Link>
              </li>
              <li>
                <Link to="/demarrer" className="text-muted transition-colors hover:text-text">
                  Commencer
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
              Compte
            </p>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/connexion" className="text-muted transition-colors hover:text-text">
                  Se connecter
                </Link>
              </li>
              <li>
                <Link to="/demarrer" className="text-muted transition-colors hover:text-text">
                  Créer un compte
                </Link>
              </li>
              <li>
                <a
                  href="mailto:contact@grabeleads.fr"
                  className="text-muted transition-colors hover:text-text"
                >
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
              className="mt-3 inline-flex text-sm font-medium text-accent transition-opacity hover:opacity-80"
            >
              Politique de confidentialité →
            </Link>
          </div>
        </div>
        <p className="mt-12 text-center text-xs text-muted/80">
          GrabeLeads © 2026 · Tous droits réservés
        </p>
      </div>
    </footer>
  )
}
