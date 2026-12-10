import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

const css = (name: string) => document.documentElement.style.getPropertyValue(name)
const mockMotion = (reduce: boolean) =>
  vi.stubGlobal('matchMedia', (q: string) => ({ matches: reduce && q.includes('reduce'), media: q, addEventListener() {}, removeEventListener() {} }))

describe('colour set', () => {
  beforeEach(() => {
    vi.resetModules()
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('writes the client colours, white text on dark sets', async () => {
    const { setClient, currentClient } = await import('./colour-set')
    setClient(1)
    expect(css('--set')).toBe('#2A1626')
    expect(css('--setfg')).toBe('#FFFFFF')
    expect(css('--seta')).toBe('#D4489A')
    expect(currentClient()).toBe(1)
  })

  it('swaps the near-white Sebans accent for a visible blue-grey', async () => {
    const { setClient } = await import('./colour-set')
    setClient(3)
    expect(css('--seta')).toBe('#C9D6E4')
    expect(css('--setfg')).toBe('#0E0E0E')
  })

  it('advances one client every 4.2 s', async () => {
    mockMotion(false)
    const { setClient, startCycle, currentClient } = await import('./colour-set')
    setClient(1)
    const stop = startCycle()
    vi.advanceTimersByTime(4200)
    expect(currentClient()).toBe(2)
    stop()
    vi.advanceTimersByTime(8400)
    expect(currentClient()).toBe(2)
  })

  it('holds still while the hero is on screen', async () => {
    mockMotion(false)
    const { setClient, startCycle, setHeroOnScreen, currentClient } = await import('./colour-set')
    setClient(1)
    setHeroOnScreen(true)
    const stop = startCycle()
    vi.advanceTimersByTime(8400)
    expect(currentClient()).toBe(1)
    stop()
  })

  it('never cycles under reduced motion', async () => {
    mockMotion(true)
    const { setClient, startCycle, currentClient } = await import('./colour-set')
    setClient(0)
    startCycle()
    vi.advanceTimersByTime(20000)
    expect(currentClient()).toBe(0)
  })
})
