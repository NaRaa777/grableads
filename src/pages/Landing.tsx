import { Link } from 'react-router-dom'
import { MapPin, Download, CheckCircle2, Sparkles, ArrowRight } from 'lucide-react'
import { Pill } from '@/components/Pill'
import { LiveDemo } from '@/components/LiveDemo'
import { StatCard } from '@/components/StatCard'
import { FadeIn } from '@/components/FadeIn'
import { MarketingHeader } from '@/components/layout/MarketingHeader'
import { MarketingFooter } from '@/components/layout/MarketingFooter'
import { useState } from 'react'

function EmailCapture({
  buttonLabel = '500 crédits gratuits',
}: {
  buttonLabel?: string
}) {
  const [email, setEmail] = useState('')

  return (
    <div className="w-full max-w-lg">
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          type="email"
          placeholder="Entrez votre email pro"
          className="input-field min-h-12 flex-1"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Link
          to={`/connexion${email ? `?email=${encodeURIComponent(email)}` : ''}`}
          className="btn-primary w-full shrink-0 text-center sm:w-auto"
        >
          {buttonLabel}
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
      <p className="mt-3 text-center text-xs leading-relaxed text-muted sm:text-left">
        Sans mot de passe · Code à 6 chiffres par email · Sans carte bancaire
      </p>
    </div>
  )
}

export function LandingPage() {
  return (
    <div className="mesh-bg min-h-screen w-full overflow-x-clip">
      <div className="bg-accent/[0.04] px-4 py-2.5 text-center text-xs sm:text-sm">
        <span className="inline-flex max-w-full flex-col items-center gap-1 sm:flex-row sm:gap-3">
          <span className="inline-flex items-center gap-2 font-medium text-text">
            <span className="pulse-dot" aria-hidden="true" />
            Toute la France — 101 départements
          </span>
          <span className="text-muted">
            Commencez à trouver des leads aujourd&apos;hui
          </span>
        </span>
      </div>

      <MarketingHeader />

      <main className="relative w-full">
        <section className="hero-glow pb-16 pt-10 sm:pb-24 sm:pt-16 lg:pt-24">
          <div className="page-container">
          <FadeIn>
            <Pill
              variant="glow"
              className="mb-6 max-w-full flex-wrap gap-x-2 gap-y-1 px-3 py-2 text-[11px] leading-snug sm:mb-8 sm:flex-nowrap sm:px-4 sm:text-xs"
            >
              <Sparkles
                className="h-3.5 w-3.5 shrink-0 text-accent"
                aria-hidden="true"
              />
              <span className="shrink-0 font-bold text-accent">NOUVEAU</span>
              <span className="min-w-0 text-muted">
                Recherche sur carte en direct — regardez les leads arriver
              </span>
            </Pill>
          </FadeIn>

          <FadeIn delay={100} parallax={0.04}>
            <h1 className="max-w-4xl font-display text-[1.875rem] font-extrabold leading-[1.08] tracking-tight min-[360px]:text-[2.125rem] min-[400px]:text-5xl sm:text-6xl lg:text-[4.25rem]">
              Scrapez{' '}
              <span className="highlight-accent">Google Maps</span>
              <span className="mt-2 block text-gradient sm:mt-3">
                à grande échelle
              </span>
            </h1>
          </FadeIn>

          <FadeIn delay={200} parallax={0.03}>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted sm:mt-8 sm:text-lg lg:text-xl">
              Des leads Google Maps avec emails vérifiés, à partir de{' '}
              <span className="font-semibold text-text">1,35 €</span> pour 10 000
              contacts. Ciblage par département, export CSV en un clic.
            </p>
          </FadeIn>

          <FadeIn delay={300} className="mt-10">
            <EmailCapture />
          </FadeIn>
          </div>
        </section>

        <section id="demo" className="page-container pb-16 sm:pb-24">
          <FadeIn parallax={0.05}>
            <div className="mb-8 text-center sm:mb-10">
              <Pill variant="accent" className="mb-4">
                DÉMO INTERACTIVE
              </Pill>
              <h2 className="font-display text-2xl font-bold sm:text-3xl">
                Voyez le produit en action
              </h2>
              <p className="mx-auto mt-3 max-w-lg text-sm text-muted sm:text-base">
                Même interface que votre dashboard — testez sans créer de compte.
              </p>
            </div>
          </FadeIn>
          <FadeIn delay={150}>
            <LiveDemo />
          </FadeIn>
        </section>

        <section className="page-container section-pad-sm">
          <FadeIn>
            <p className="mb-8 text-center text-[11px] font-semibold uppercase tracking-[0.18em] text-muted sm:mb-10">
              Conçu pour les agences et équipes outbound
            </p>
          </FadeIn>
          <FadeIn delay={100}>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
              <StatCard value="101" label="Départements" />
              <StatCard value="Live" label="Données fraîches" accent />
              <StatCard value="1 clic" label="Emails vérifiés" />
              <StatCard value="CSV·XLSX" label="Export prêt" />
            </div>
          </FadeIn>
        </section>

        <section id="features" className="page-container section-pad">
          <FadeIn className="text-center" parallax={0.04}>
            <Pill variant="accent" className="mb-5">
              CE QUE VOUS OBTENEZ
            </Pill>
            <h2 className="mx-auto max-w-2xl font-display text-3xl font-bold sm:text-4xl lg:text-5xl">
              Jusqu&apos;à 300 000 leads Google Maps avec emails
            </h2>
          </FadeIn>

          <div className="mt-14 grid gap-5 sm:grid-cols-3 sm:gap-6">
            {[
              {
                icon: CheckCircle2,
                title: 'Emails vérifiés en 1 clic',
                desc: 'Validez vos contacts avant d\'envoyer vos séquences outbound.',
              },
              {
                icon: MapPin,
                title: 'Ciblage par département',
                desc: '101 départements français, métropole et outre-mer.',
              },
              {
                icon: Download,
                title: 'Export prêt pour vos séquences',
                desc: 'CSV et XLSX compatibles avec vos outils de prospection.',
              },
            ].map((f, i) => (
              <FadeIn key={f.title} delay={i * 100} parallax={0.06}>
                <div className="card-premium group h-full p-6 sm:p-8">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/10 transition-colors group-hover:bg-accent/15">
                    <f.icon className="h-6 w-6 text-accent" />
                  </div>
                  <h3 className="mt-5 font-display text-lg font-bold sm:text-xl">
                    {f.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted">
                    {f.desc}
                  </p>
                </div>
              </FadeIn>
            ))}
          </div>
        </section>

        <section className="page-container pb-16 sm:pb-24">
          <FadeIn parallax={0.05}>
            <div className="card-premium relative overflow-hidden p-6 sm:p-12 lg:p-14">
              <div className="relative">
                <Pill variant="accent" pulse className="mb-6">
                  France · 101 départements
                </Pill>
                <h2 className="max-w-xl font-display text-2xl font-bold sm:text-4xl lg:text-5xl">
                  Prêt à arrêter de chasser les leads à la main ?
                </h2>
                <p className="mt-4 max-w-lg text-base leading-relaxed text-muted">
                  Inscrivez-vous, récupérez vos 500 crédits gratuits et scrapez
                  une liste fraîche de contacts à démarcher.
                </p>
                <div className="mt-8">
                  <EmailCapture />
                </div>
              </div>
            </div>
          </FadeIn>
        </section>
      </main>

      <MarketingFooter />
    </div>
  )
}
