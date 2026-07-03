import { cn } from '@/lib/utils'

interface LogoProps {
  className?: string
  showText?: boolean
  size?: 'sm' | 'md' | 'lg'
}

const sizes = {
  sm: { icon: 28, text: 'text-lg' },
  md: { icon: 36, text: 'text-xl' },
  lg: { icon: 44, text: 'text-2xl' },
}

export function Logo({ className, showText = true, size = 'md' }: LogoProps) {
  const s = sizes[size]
  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <svg
        width={s.icon}
        height={s.icon}
        viewBox="0 0 40 40"
        fill="none"
        aria-hidden="true"
      >
        <rect
          x="2"
          y="2"
          width="36"
          height="36"
          rx="10"
          fill="url(#gl-gradient)"
          filter="url(#gl-glow)"
        />
        <path
          d="M20 9C15.58 9 12 12.58 12 17c0 5.25 8 14 8 14s8-8.75 8-14c0-4.42-3.58-8-8-8z"
          fill="#04120C"
        />
        <circle cx="20" cy="17" r="2.5" fill="#2EE6A6" />
        <path
          d="M11 28h18"
          stroke="#04120C"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="14" cy="25" r="1.5" fill="#2EE6A6" />
        <circle cx="20" cy="24" r="1.5" fill="#2EE6A6" />
        <circle cx="26" cy="25" r="1.5" fill="#2EE6A6" />
        <path
          d="M14 25L20 20M26 25L20 20"
          stroke="#04120C"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
        <defs>
          <filter id="gl-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <linearGradient
            id="gl-gradient"
            x1="2"
            y1="2"
            x2="38"
            y2="38"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#2EE6A6" />
            <stop offset="1" stopColor="#14B8A6" />
          </linearGradient>
        </defs>
      </svg>
      {showText && (
        <span className={cn('font-display font-bold tracking-tight', s.text)}>
          Grabe<span className="text-accent">Leads</span>
        </span>
      )}
    </div>
  )
}
