import { useEffect, useRef, useState, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface ParallaxProps {
  children: ReactNode
  speed?: number
  className?: string
}

export function Parallax({ children, speed = 0.06, className }: ParallaxProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [offset, setOffset] = useState(0)

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches
    if (prefersReduced) return

    let raf = 0

    const update = () => {
      const el = ref.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const center = rect.top + rect.height * 0.5 - window.innerHeight * 0.5
      setOffset(center * speed)
    }

    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(update)
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    update()

    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [speed])

  return (
    <div
      ref={ref}
      className={cn('will-change-transform', className)}
      style={{ transform: `translate3d(0, ${offset}px, 0)` }}
    >
      {children}
    </div>
  )
}

interface FloatingOrbProps {
  className?: string
  speed?: number
  size?: string
}

export function FloatingOrb({ className, speed = 0.12, size = 'h-64 w-64' }: FloatingOrbProps) {
  return (
    <Parallax speed={speed} className={cn('pointer-events-none absolute', className)}>
      <div className={cn('orb orb-accent opacity-50', size)} aria-hidden="true" />
    </Parallax>
  )
}
