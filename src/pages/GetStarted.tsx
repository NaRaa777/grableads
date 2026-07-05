import { Link } from 'react-router-dom'

import { Logo } from '@/components/Logo'

import { PricingCard } from '@/components/PricingCard'

import { MarketingFooter } from '@/components/layout/MarketingFooter'

import { PRICING_PLANS, FREE_WELCOME_CREDITS } from '@/lib/pricing'

import { useState } from 'react'



export function GetStartedPage() {

  const [email, setEmail] = useState('')

  const [codeEmail, setCodeEmail] = useState('')

  const [signupCode, setSignupCode] = useState('')



  const handleSelectPlan = (planId: string) => {

    alert(

      `Checkout Stripe pour l'offre ${planId} — branchement prévu en étape 2.`,

    )

  }



  return (

    <div className="mesh-bg min-h-screen">

      <header className="glass-nav border-b border-border/60">

        <div className="page-container flex justify-center py-5 sm:py-6">

          <Link to="/" className="transition-opacity hover:opacity-90">

            <Logo size="lg" />

          </Link>

        </div>

      </header>



      <main className="page-container section-pad-sm">

        <div className="mx-auto max-w-3xl text-center">

          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">

            Offres payantes

          </p>

          <h1 className="mt-4 font-display text-3xl font-bold sm:text-4xl lg:text-5xl">

            Choisissez votre volume de leads

          </h1>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-muted sm:text-base">

            Commencez sur une offre payante, ou passez à la vitesse supérieure

            plus tard depuis votre compte.

          </p>

        </div>



        <div className="mt-12 grid items-stretch gap-6 lg:grid-cols-3 lg:gap-8">

          {PRICING_PLANS.map((plan) => (

            <PricingCard

              key={plan.id}

              tier={plan.tier}

              price={plan.price}

              originalPrice={plan.originalPrice}

              headline={plan.headline}

              features={plan.features}

              popular={plan.popular}

              onSelect={() => handleSelectPlan(plan.id)}

            />

          ))}

        </div>



        <div className="card-premium mt-12 p-6 sm:p-10">

          <h3 className="font-display text-xl font-bold sm:text-2xl">

            Ou créez un compte gratuit

          </h3>

          <p className="mt-2 text-sm leading-relaxed text-muted">

            Scrapez vos {FREE_WELCOME_CREDITS} premiers leads avec emails, offerts. Sans carte

            bancaire.

          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">

            <input

              type="email"

              placeholder="vous@exemple.com"

              className="input-field min-h-12 flex-1"

              value={email}

              onChange={(e) => setEmail(e.target.value)}

            />

            <Link

              to={`/inscription${email ? `?email=${encodeURIComponent(email)}` : ''}`}

              className="btn-primary shrink-0 text-center"

            >

              {FREE_WELCOME_CREDITS} crédits gratuits

            </Link>

          </div>

          <p className="mt-3 text-xs text-muted">

            {FREE_WELCOME_CREDITS} crédits offerts · Sans carte bancaire

          </p>

        </div>



        <div className="card-premium mt-8 p-6 sm:p-10">

          <h3 className="font-display text-xl font-bold">

            Un code d&apos;inscription ?

          </h3>

          <p className="mt-2 text-sm text-muted">

            Utilisez un code d&apos;invitation ou d&apos;accès test.

          </p>

          <div className="mt-6 space-y-4">

            <div>

              <label className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">

                Email

              </label>

              <input

                type="email"

                placeholder="vous@exemple.com"

                className="input-field mt-2.5 min-h-12"

                value={codeEmail}

                onChange={(e) => setCodeEmail(e.target.value)}

              />

            </div>

            <div>

              <label className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">

                Code d&apos;inscription

              </label>

              <input

                type="text"

                placeholder="XXX-XXXX-XX"

                className="input-field mt-2.5 min-h-12 uppercase"

                value={signupCode}

                onChange={(e) => setSignupCode(e.target.value.toUpperCase())}

              />

            </div>

            <Link

              to={`/inscription?email=${encodeURIComponent(codeEmail)}&code=${encodeURIComponent(signupCode)}`}

              className="btn-primary inline-flex w-full justify-center sm:w-auto"

            >

              Créer le compte

            </Link>

          </div>

          <p className="mt-5 text-center text-sm text-muted">

            Déjà un compte ?{' '}

            <Link to="/connexion" className="font-medium text-accent hover:underline">

              Se connecter

            </Link>

          </p>

        </div>

      </main>



      <MarketingFooter />

    </div>

  )

}


