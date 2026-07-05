import { cn } from '@/lib/utils'
import {
  getPasswordStrength,
  passwordStrengthLabel,
  type PasswordStrength,
} from '@/lib/auth'

const strengthColor: Record<Exclude<PasswordStrength, 'empty'>, string> = {
  weak: 'bg-red-400',
  medium: 'bg-amber-400',
  strong: 'bg-accent',
}

export function PasswordStrengthIndicator({ password }: { password: string }) {
  const strength = getPasswordStrength(password)
  if (strength === 'empty') return null

  const width =
    strength === 'weak' ? '33%' : strength === 'medium' ? '66%' : '100%'

  return (
    <div className="mt-2">
      <div className="h-1 overflow-hidden rounded-full bg-border/60">
        <div
          className={cn('h-full rounded-full transition-all', strengthColor[strength])}
          style={{ width }}
        />
      </div>
      <p className="mt-1 text-xs text-muted">
        Force :{' '}
        <span
          className={cn(
            strength === 'weak' && 'text-red-400',
            strength === 'medium' && 'text-amber-400',
            strength === 'strong' && 'text-accent',
          )}
        >
          {passwordStrengthLabel[strength]}
        </span>
      </p>
    </div>
  )
}
