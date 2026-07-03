import { cn } from '@/lib/utils'

interface PillProps {
  children: React.ReactNode
  variant?: 'default' | 'outline' | 'accent' | 'success' | 'glow'
  className?: string
  pulse?: boolean
}

export function Pill({
  children,
  variant = 'default',
  className,
  pulse,
}: PillProps) {
  return (
    <span
      className={cn(
        'inline-flex max-w-full items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium',
        variant === 'default' && 'bg-surface-2 text-muted',
        variant === 'outline' &&
          'border border-border bg-transparent text-text',
        variant === 'glow' && 'pill-glow text-text',
        variant === 'accent' && 'bg-accent/15 text-accent',
        variant === 'success' && 'bg-success-bg text-success',
        className,
      )}
    >
      {pulse && <span className="pulse-dot" aria-hidden="true" />}
      {children}
    </span>
  )
}
