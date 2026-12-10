import { describe, it, expect, vi } from 'vitest'
import { stopScroll, startScroll, onScroll, getLenis, wantsSmoothScroll } from './scroll'

describe('scroll helpers without Lenis', () => {
  it('has no Lenis by default', () => {
    expect(getLenis()).toBeNull()
  })
  it('locks and unlocks the page with overflow', () => {
    stopScroll()
    expect(document.documentElement.style.overflow).toBe('hidden')
    startScroll()
    expect(document.documentElement.style.overflow).toBe('')
  })
  it('listens to window scroll and unsubscribes', () => {
    const cb = vi.fn()
    const off = onScroll(cb)
    window.dispatchEvent(new Event('scroll'))
    expect(cb).toHaveBeenCalledTimes(1)
    off()
    window.dispatchEvent(new Event('scroll'))
    expect(cb).toHaveBeenCalledTimes(1)
  })
})

describe('wantsSmoothScroll', () => {
  const media = (matches: string[]) =>
    vi.stubGlobal('matchMedia', (q: string) => ({ matches: matches.includes(q), media: q, addEventListener() {}, removeEventListener() {} }))

  it('is on for a mouse with motion allowed', () => {
    media([])
    expect(wantsSmoothScroll()).toBe(true)
  })
  it('is off under reduced motion', () => {
    media(['(prefers-reduced-motion: reduce)'])
    expect(wantsSmoothScroll()).toBe(false)
  })
  it('is off on touch screens', () => {
    media(['(hover: none) and (pointer: coarse)'])
    expect(wantsSmoothScroll()).toBe(false)
  })
})

describe('scroll lock before Lenis exists', () => {
  it('applies a stop requested earlier when Lenis arrives, and not after a start', async () => {
    const { setLenis } = await import('./scroll')
    const fake = () => ({ stop: vi.fn(), start: vi.fn() })
    stopScroll()
    const a = fake()
    setLenis(a as never)
    expect(a.stop).toHaveBeenCalledTimes(1)
    setLenis(null)
    startScroll()
    const b = fake()
    setLenis(b as never)
    expect(b.stop).not.toHaveBeenCalled()
    setLenis(null)
  })
})
