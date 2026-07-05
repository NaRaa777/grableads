import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'

export function CustomCursor() {
  const { pathname } = useLocation()
  const ringRef = useRef<HTMLDivElement>(null)
  const dotRef = useRef<HTMLDivElement>(null)
  const dotPos = useRef({ x: 0, y: 0 })
  const ringPos = useRef({ x: 0, y: 0 })
  const target = useRef({ x: 0, y: 0 })
  const hovering = useRef(false)
  const clicking = useRef(false)
  const [enabled, setEnabled] = useState(false)

  useEffect(() => {
    if (pathname.startsWith('/app')) {
      setEnabled(false)
      document.body.classList.remove('custom-cursor-active')
      return
    }

    const finePointer = window.matchMedia('(pointer: fine)').matches
    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches
    if (!finePointer || reducedMotion) return

    setEnabled(true)
    document.body.classList.add('custom-cursor-active')

    let raf = 0

    const onMove = (e: MouseEvent) => {
      target.current = { x: e.clientX, y: e.clientY }
    }

    const onDown = () => {
      clicking.current = true
    }

    const onUp = () => {
      clicking.current = false
    }

    const onOver = (e: MouseEvent) => {
      const el = e.target as HTMLElement
      hovering.current = Boolean(
        el.closest('a, button, [role="button"], [data-cursor-hover]'),
      )
    }

    const tick = () => {
      dotPos.current.x += (target.current.x - dotPos.current.x) * 0.45
      dotPos.current.y += (target.current.y - dotPos.current.y) * 0.45
      ringPos.current.x += (target.current.x - ringPos.current.x) * 0.14
      ringPos.current.y += (target.current.y - ringPos.current.y) * 0.14

      const ring = ringRef.current
      const dot = dotRef.current
      if (ring && dot) {
        const ringScale = clicking.current ? 0.75 : hovering.current ? 1.35 : 1
        const dotScale = clicking.current ? 0.5 : hovering.current ? 0 : 1

        ring.style.transform = `translate(${ringPos.current.x}px, ${ringPos.current.y}px) translate(-50%, -50%) scale(${ringScale})`
        dot.style.transform = `translate(${dotPos.current.x}px, ${dotPos.current.y}px) translate(-50%, -50%) scale(${dotScale})`

        ring.dataset.hover = hovering.current ? 'true' : 'false'
        ring.dataset.click = clicking.current ? 'true' : 'false'
      }

      raf = requestAnimationFrame(tick)
    }

    window.addEventListener('mousemove', onMove)
    window.addEventListener('mousedown', onDown)
    window.addEventListener('mouseup', onUp)
    window.addEventListener('mouseover', onOver)
    raf = requestAnimationFrame(tick)

    return () => {
      document.body.classList.remove('custom-cursor-active')
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mousedown', onDown)
      window.removeEventListener('mouseup', onUp)
      window.removeEventListener('mouseover', onOver)
      cancelAnimationFrame(raf)
    }
  }, [pathname])

  if (!enabled || pathname.startsWith('/app')) return null

  return (
    <>
      <div ref={ringRef} className="custom-cursor-ring" aria-hidden="true" />
      <div ref={dotRef} className="custom-cursor-dot" aria-hidden="true" />
    </>
  )
}
