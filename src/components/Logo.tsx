import { useId } from 'react'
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

function LogoMark({ size }: { size: number }) {
  const gradientId = useId()

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={gradientId}
          x1="8"
          y1="6"
          x2="42"
          y2="44"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#5FFFC8" />
          <stop offset="0.45" stopColor="#2EE6A6" />
          <stop offset="1" stopColor="#0F766E" />
        </linearGradient>
      </defs>
      <g stroke={`url(#${gradientId})`} strokeLinecap="round">
        <circle cx="6.5" cy="16.5" r="1.25" fill={`url(#${gradientId})`} stroke="none" />
        <line x1="9" y1="16.5" x2="14.5" y2="16.5" strokeWidth="2" />
        <line x1="4" y1="20.5" x2="13" y2="20.5" strokeWidth="2" />
        <circle cx="5.5" cy="24" r="1" fill={`url(#${gradientId})`} stroke="none" />
        <line x1="7.5" y1="24" x2="17.5" y2="24" strokeWidth="2.25" />
        <line x1="5" y1="27.5" x2="15.5" y2="27.5" strokeWidth="2" />
        <circle cx="6" cy="31" r="1.1" fill={`url(#${gradientId})`} stroke="none" />
        <line x1="8.5" y1="31" x2="14" y2="31" strokeWidth="1.75" />
        <path
          d="M35.5 11.5C27 11.5 20.5 14.5 20.5 19.5C20.5 23 24 25 30.5 25.5C37.5 26 40.5 28 40.5 31.5C40.5 37 34 40.5 24.5 40.5"
          strokeWidth="5.25"
          fill="none"
        />
      </g>
    </svg>
  )
}

export function Logo({ className, showText = true, size = 'md' }: LogoProps) {
  const s = sizes[size]
  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <LogoMark size={s.icon} />
      {showText && (
        <span className={cn('font-display font-bold tracking-tight', s.text)}>
          Grabe<span className="text-accent">Leads</span>
        </span>
      )}
    </div>
  )
}
