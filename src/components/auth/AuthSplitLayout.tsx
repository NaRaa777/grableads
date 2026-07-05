import { Link } from 'react-router-dom'
import { Check } from 'lucide-react'
import { Logo } from '@/components/Logo'
import { Pill } from '@/components/Pill'

const FEATURES = [
  '101 départements → des milliers de leads en une recherche',
  'Emails vérifiés, garantis',
  'Carte live, export CSV/XLSX dans un seul outil',
  'Recherche en direct + vérification automatique intégrées',
]

const STATS = [
  { value: '+2M', label: 'leads générés' },
  { value: 'x15', label: 'plus rapide qu\'à la main' },
  { value: '+300', label: 'recherches lancées' },
]

export function AuthPitchPanel() {
  return (
    <div className="relative hidden min-h-screen flex-col justify-between overflow-hidden bg-bg p-10 lg:flex lg:p-12 xl:p-14">
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(ellipse 70% 60% at 50% 45%, color-mix(in srgb, var(--color-accent) 12%, transparent), transparent 70%)',
        }}
      />

      <div className="relative">
        <Link to="/" className="inline-block transition-opacity hover:opacity-90">
          <Logo size="lg" />
        </Link>
      </div>

      <div className="relative max-w-lg">
        <Pill variant="outline" className="mb-8 gap-2 border-accent/30 px-4 py-1.5">
          <span className="pulse-dot" aria-hidden="true" />
          1 clic · des milliers de leads
        </Pill>

        <h1 className="font-display text-5xl font-extrabold leading-[1.05] tracking-tight xl:text-6xl">
          VOS LEADS, ENFIN
          <span className="mt-2 block text-accent">À L&apos;ÉCHELLE</span>
        </h1>

        <p className="mt-6 text-base leading-relaxed text-muted xl:text-lg">
          Une recherche → des milliers de contacts. Génère des leads Google Maps
          vérifiés, avec la précision qu&apos;il faut.
        </p>

        <ul className="mt-10 space-y-4">
          {FEATURES.map((item) => (
            <li key={item} className="flex items-start gap-3 text-sm text-muted">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-accent/40 bg-accent/5">
                <Check className="h-3.5 w-3.5 text-accent" />
              </span>
              {item}
            </li>
          ))}
        </ul>
      </div>

      <div className="relative">
        <div className="divider-gradient mb-8" />
        <div className="flex gap-10">
          {STATS.map((stat) => (
            <div key={stat.label}>
              <p className="font-display text-2xl font-bold text-text">{stat.value}</p>
              <p className="mt-1 text-xs text-muted">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function AuthFormShell({
  children,
  title,
  subtitle,
  footer,
}: {
  children: React.ReactNode
  title: string
  subtitle: string
  footer?: React.ReactNode
}) {
  return (
    <div className="relative flex min-h-screen flex-col bg-surface/40 px-4 py-10 sm:px-8 lg:bg-surface/60 lg:px-12 lg:py-0">
      <div className="mb-8 flex justify-center lg:hidden">
        <Link to="/">
          <Logo size="lg" />
        </Link>
      </div>

      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center">
        <div className="card-premium p-6 sm:p-8">
          <h2 className="font-display text-2xl font-bold tracking-tight">{title}</h2>
          <p className="mt-2 text-sm text-muted">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
        {footer}
      </div>

      <p className="mx-auto mt-6 hidden text-right text-xs text-muted/70 lg:absolute lg:bottom-8 lg:right-12 lg:mt-0 lg:block">
        Session sécurisée
      </p>
    </div>
  )
}

export function AuthSplitLayout({
  children,
  title,
  subtitle,
  footer,
}: {
  children: React.ReactNode
  title: string
  subtitle: string
  footer?: React.ReactNode
}) {
  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-2">
      <AuthPitchPanel />
      <AuthFormShell title={title} subtitle={subtitle} footer={footer}>
        {children}
      </AuthFormShell>
    </div>
  )
}

export function AuthDivider() {
  return (
    <div className="relative my-6">
      <div className="absolute inset-0 flex items-center">
        <div className="w-full border-t border-border/80" />
      </div>
      <p className="relative mx-auto w-fit bg-surface px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">
        Ou par email
      </p>
    </div>
  )
}

export function GoogleButton() {
  return (
    <button
      type="button"
      className="btn-outline w-full"
      onClick={() => {
        /* OAuth Google — branchement prévu ultérieurement */
      }}
    >
      <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
        <path
          fill="#4285F4"
          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        />
        <path
          fill="#34A853"
          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        />
        <path
          fill="#FBBC05"
          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        />
        <path
          fill="#EA4335"
          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        />
      </svg>
      Continuer avec Google
    </button>
  )
}
