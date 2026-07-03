import { Link } from 'react-router-dom'
import { Logo } from '@/components/Logo'
import { MarketingFooter } from '@/components/layout/MarketingFooter'

export function ConfidentialitePage() {
  return (
    <div className="mesh-bg min-h-screen">
      <header className="glass-nav border-b border-border/60">
        <div className="page-container-narrow py-5">
          <Link to="/" className="inline-block transition-opacity hover:opacity-90">
            <Logo />
          </Link>
        </div>
      </header>

      <main className="page-container-narrow section-pad-sm">
        <h1 className="font-display text-3xl font-bold sm:text-4xl">
          Politique de confidentialité
        </h1>
        <p className="mt-3 text-sm text-muted">Dernière mise à jour : juillet 2026</p>

        <div className="card-premium mt-10 space-y-8 p-6 sm:p-10">
          <section className="space-y-3 text-sm leading-relaxed text-muted">
            <h2 className="font-display text-xl font-bold text-text">
              Responsable du traitement
            </h2>
            <p>
              GrabeLeads (« nous ») est responsable du traitement des données
              personnelles collectées via la plateforme grabeleads.fr.
            </p>
          </section>

          <section className="space-y-3 text-sm leading-relaxed text-muted">
            <h2 className="font-display text-xl font-bold text-text">
              Données collectées
            </h2>
            <p>
              Nous collectons votre adresse email professionnelle, les données de
              profil (crédits, plan d&apos;abonnement), l&apos;historique de vos
              recherches et exports, ainsi que des données techniques (logs,
              adresse IP) nécessaires au fonctionnement du service.
            </p>
          </section>

          <section className="space-y-3 text-sm leading-relaxed text-muted">
            <h2 className="font-display text-xl font-bold text-text">
              Données de leads
            </h2>
            <p>
              Les leads générés proviennent de données professionnelles publiques
              accessibles via Google Maps et sources équivalentes. GrabeLeads est
              destiné à la prospection B2B. Chaque contact professionnel dispose
              d&apos;un droit d&apos;opposition et de désinscription à tout
              moment.
            </p>
          </section>

          <section className="space-y-3 text-sm leading-relaxed text-muted">
            <h2 className="font-display text-xl font-bold text-text">
              Base légale
            </h2>
            <p>
              Le traitement de vos données de compte repose sur l&apos;exécution
              du contrat (article 6.1.b du RGPD). La prospection B2B sur la base
              de données professionnelles publiques repose sur l&apos;intérêt
              légitime (article 6.1.f du RGPD), dans le respect des recommandations
              de la CNIL.
            </p>
          </section>

          <section className="space-y-3 text-sm leading-relaxed text-muted">
            <h2 className="font-display text-xl font-bold text-text">
              Vos droits
            </h2>
            <p>
              Vous disposez d&apos;un droit d&apos;accès, de rectification, de
              suppression, de limitation et d&apos;opposition. Contact :{' '}
              <a
                href="mailto:contact@grabeleads.fr"
                className="font-medium text-accent hover:underline"
              >
                contact@grabeleads.fr
              </a>
            </p>
          </section>
        </div>
      </main>

      <MarketingFooter />
    </div>
  )
}
