import type Lenis from 'lenis'

/*
 * One place to reach the page's smooth scroller. Lenis only exists on desktop
 * with motion allowed; on touch devices and under reduced motion every helper
 * falls back to the native page scroll, so callers never have to check.
 */

let lenis: Lenis | null = null
// a stop requested before Lenis was created (the loader runs first) is applied when it arrives
let stopped = false

export function getLenis(): Lenis | null {
  return lenis
}

/** Whether this device gets Lenis smooth scrolling: a mouse, with motion allowed. */
export function wantsSmoothScroll(): boolean {
  return !(
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    window.matchMedia('(hover: none) and (pointer: coarse)').matches
  )
}

export function setLenis(l: Lenis | null): void {
  lenis = l
  if (l && stopped) l.stop()
}

export function stopScroll(): void {
  stopped = true
  if (lenis) lenis.stop()
  else document.documentElement.style.overflow = 'hidden'
}

export function startScroll(): void {
  stopped = false
  if (lenis) lenis.start()
  document.documentElement.style.overflow = ''
}

/** Calls back with the scroll position and direction (1 down, -1 up). Returns an unsubscribe function. */
export function onScroll(cb: (y: number, dir: 1 | -1) => void): () => void {
  const l = lenis
  if (l) {
    const handler = ({ scroll, direction }: { scroll: number; direction: number }) => cb(scroll, direction < 0 ? -1 : 1)
    l.on('scroll', handler)
    return () => l.off('scroll', handler)
  }
  let last = window.scrollY
  const handler = () => {
    const y = window.scrollY
    cb(y, y < last ? -1 : 1)
    last = y
  }
  window.addEventListener('scroll', handler, { passive: true })
  return () => window.removeEventListener('scroll', handler)
}
