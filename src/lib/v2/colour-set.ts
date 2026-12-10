import { HERO_SETS } from './home-data'

/*
 * The studio wears its clients' colours. The hero sets the client on screen;
 * past the hero the colour keeps moving through all five, every 4.2 s.
 * Written as CSS variables on <html>: --set (field), --setfg (text on it),
 * --seta (accent, used by the statement highlights and the footer hovers).
 */

let current = 0
let heroOnScreen = false

export function setClient(i: number): void {
  const s = HERO_SETS[i]
  if (!s) return
  current = i
  const r = document.documentElement.style
  r.setProperty('--set', s.bg)
  r.setProperty('--setfg', s.dark ? '#FFFFFF' : '#0E0E0E')
  // Sebans' accent is near-white and would vanish on the white page
  r.setProperty('--seta', s.accent === '#F3F7FC' ? '#C9D6E4' : s.accent)
}

export function currentClient(): number {
  return current
}

export function setHeroOnScreen(on: boolean): void {
  heroOnScreen = on
}

/** Starts the 4.2 s cycle (never under reduced motion). Returns a stop function. */
export function startCycle(): () => void {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {}
  const id = window.setInterval(() => {
    if (heroOnScreen || document.hidden) return
    setClient((current + 1) % HERO_SETS.length)
  }, 4200)
  return () => window.clearInterval(id)
}
