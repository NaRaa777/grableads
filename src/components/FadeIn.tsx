import { useEffect, useRef, useState, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

export function useInView(threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true)
          observer.disconnect()
        }
      },
      { threshold },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [threshold])

  return { ref, inView }
}

interface FadeInProps {
  children: ReactNode
  className?: string
  delay?: number
  parallax?: number
}

export function FadeIn({
  children,
  className,
  delay = 0,
  parallax = 0,
}: FadeInProps) {
  const { ref, inView } = useInView()
  const innerRef = useRef<HTMLDivElement>(null)
  const [scrollY, setScrollY] = useState(0)

  useEffect(() => {
    if (!parallax || !inView) return

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches
    if (prefersReduced) return

    let raf = 0

    const update = () => {
      const el = innerRef.current ?? ref.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const center = rect.top + rect.height * 0.5 - window.innerHeight * 0.5
      setScrollY(center * parallax)
    }

    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(update)
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    update()

    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [parallax, inView, ref])

  const content = parallax ? (
    <div
      ref={innerRef}
      className="will-change-transform"
      style={{ transform: `translate3d(0, ${scrollY}px, 0)` }}
    >
      {children}
    </div>
  ) : (
    children
  )

  return (
    <div
      ref={ref}
      className={cn(inView && 'fade-in-up', className)}
      style={inView ? { animationDelay: `${delay}ms` } : { opacity: 0 }}
    >
      {content}
    </div>
  )
}
