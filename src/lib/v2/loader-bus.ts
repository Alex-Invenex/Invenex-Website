/*
 * Hand-off between the loader and the page under it. The hero reports how far
 * its textures have loaded and says when it is ready; it also registers where
 * its frame and nav logo are, so the loader can grow into it. Pages without a
 * hero never register, and the loader simply fades out over them.
 */

export type LoaderState = { progress: number; ready: boolean }
export type HeroTarget = {
  frame: () => DOMRect
  navLogo: () => HTMLElement | null
  playIntro: () => void
}

const KEY = 'inx-pre'
let state: LoaderState = { progress: 0, ready: false }
let hero: HeroTarget | null = null
let quick: boolean | null = null
let finished = false
const subs = new Set<(s: LoaderState) => void>()

const emit = () => subs.forEach((cb) => cb(state))

export function getState(): LoaderState {
  return state
}

export function reportProgress(f: number): void {
  const p = Math.min(1, Math.max(state.progress, f))
  if (p === state.progress) return
  state = { ...state, progress: p }
  emit()
}

export function markReady(): void {
  if (state.ready) return
  state = { progress: 1, ready: true }
  emit()
}

export function subscribe(cb: (s: LoaderState) => void): () => void {
  subs.add(cb)
  return () => subs.delete(cb)
}

export function registerHero(h: HeroTarget | null): void {
  hero = h
  // the loader is long gone (a client-side visit back to the homepage): start the hero at once
  if (h && finished) h.playIntro()
}

/** Called by the loader once it has cleared. */
export function finish(): void {
  finished = true
}

export function isFinished(): boolean {
  return finished
}

export function getHero(): HeroTarget | null {
  return hero
}

/** True when the loader already played in this tab. Read once per page load; false if storage is blocked. */
export function isQuickVisit(): boolean {
  if (quick !== null) return quick
  try {
    quick = sessionStorage.getItem(KEY) === '1'
    sessionStorage.setItem(KEY, '1')
  } catch {
    quick = false
  }
  return quick
}
