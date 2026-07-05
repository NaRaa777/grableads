import { useEffect, useRef, useState } from 'react'
import { cn, prefersReducedMotion } from '@/lib/utils'

interface AnimatedCounterProps {
  value: number
  duration?: number
  className?: string
}

export function AnimatedCounter({
  value,
  duration = 1200,
  className,
}: AnimatedCounterProps) {
  const [display, setDisplay] = useState(0)
  const prev = useRef(0)

  useEffect(() => {
    if (prefersReducedMotion()) {
      setDisplay(value)
      prev.current = value
      return
    }

    const start = prev.current
    const diff = value - start

    if (Math.abs(diff) <= 2) {
      setDisplay(value)
      prev.current = value
      return
    }

    const startTime = performance.now()

    const tick = (now: number) => {
      const elapsed = now - startTime
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplay(Math.round(start + diff * eased))
      if (progress < 1) requestAnimationFrame(tick)
      else prev.current = value
    }

    requestAnimationFrame(tick)
  }, [value, duration])

  return (
    <span className={cn('tabular-nums', className)}>
      {new Intl.NumberFormat('fr-FR').format(display)}
    </span>
  )
}
