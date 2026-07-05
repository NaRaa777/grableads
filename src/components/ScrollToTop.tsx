import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { scrollToHash, scrollToTop } from '@/lib/scroll'

/** Remonte en haut à chaque changement de route (sauf navigation interne /app). */
export function ScrollToTop() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (pathname.startsWith('/app')) return

    if (hash) {
      const id = hash.replace('#', '')
      requestAnimationFrame(() => {
        scrollToHash(id)
      })
      return
    }
    scrollToTop()
  }, [pathname, hash])

  return null
}
