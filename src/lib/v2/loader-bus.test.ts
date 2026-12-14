import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

describe('loader bus', () => {
  beforeEach(() => {
    vi.resetModules()
    sessionStorage.clear()
  })
  afterEach(() => vi.restoreAllMocks())

  it('only ever moves progress forward, capped at 1', async () => {
    const bus = await import('./loader-bus')
    const seen: number[] = []
    bus.subscribe((s) => seen.push(s.progress))
    bus.reportProgress(0.5)
    bus.reportProgress(0.3)
    expect(bus.getState().progress).toBe(0.5)
    bus.reportProgress(4)
    expect(bus.getState().progress).toBe(1)
    expect(seen.at(-1)).toBe(1)
  })

  it('tells subscribers when the page is ready, and unsubscribes', async () => {
    const bus = await import('./loader-bus')
    const cb = vi.fn()
    const off = bus.subscribe(cb)
    bus.markReady()
    expect(cb).toHaveBeenLastCalledWith({ progress: 1, ready: true })
    off()
    bus.reportProgress(1)
    bus.markReady()
    expect(cb).toHaveBeenCalledTimes(1)
  })

  it('treats the first load of a tab as a full visit and later loads as quick', async () => {
    const first = await import('./loader-bus')
    expect(first.isQuickVisit()).toBe(false)
    expect(first.isQuickVisit()).toBe(false) // stable within one page load
    vi.resetModules()
    const second = await import('./loader-bus')
    expect(second.isQuickVisit()).toBe(true)
  })

  it('runs the full visit when storage is blocked', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    const bus = await import('./loader-bus')
    expect(() => bus.isQuickVisit()).not.toThrow()
    expect(bus.isQuickVisit()).toBe(false)
  })

  it('plays the intro at once for a hero that mounts after the loader finished', async () => {
    const bus = await import('./loader-bus')
    const early = { frame: () => new DOMRect(), navLogo: () => null, playIntro: vi.fn() }
    bus.registerHero(early)
    expect(early.playIntro).not.toHaveBeenCalled()
    bus.finish()
    expect(bus.isFinished()).toBe(true)
    const late = { frame: () => new DOMRect(), navLogo: () => null, playIntro: vi.fn() }
    bus.registerHero(late)
    expect(late.playIntro).toHaveBeenCalledTimes(1)
  })
})
