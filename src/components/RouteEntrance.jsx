import { useEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

// A committed route may already have a heading, even while other data loads.
// Leave the layout, focus target, and interactive content in place.
export default function RouteEntrance() {
  const { pathname } = useLocation()
  const navigation = useNavigationType()
  const previous = useRef(pathname)

  useEffect(() => {
    const changed = previous.current !== pathname
    previous.current = pathname
    if (!changed || navigation !== 'PUSH') return

    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const heading = document.querySelector('.v2-shell main h1')
    if (preference.matches || !heading?.animate || heading.matches(':focus-within')) return

    const style = getComputedStyle(heading)
    const duration = style.getPropertyValue('--leonis-motion-route').trim()
    const durationMs = Number.parseFloat(duration) * (duration.endsWith('ms') ? 1 : 1000)
    const animation = heading.animate([
      { transform: `translateY(${style.getPropertyValue('--leonis-motion-rise').trim()})`, opacity: .86 },
      { transform: 'none', opacity: 1 },
    ], { duration: durationMs, easing: style.getPropertyValue('--leonis-ease-enter').trim() })
    const cancel = () => animation.cancel()
    const finish = () => {
      preference.removeEventListener('change', cancel)
      heading.removeEventListener('focusin', cancel)
    }
    animation.onfinish = finish
    animation.oncancel = finish
    preference.addEventListener('change', cancel)
    heading.addEventListener('focusin', cancel)
    return () => { cancel(); finish() }
  }, [pathname, navigation])

  return null
}
