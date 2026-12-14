'use client'

import { useEffect } from 'react'
import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { setLenis, wantsSmoothScroll } from '@/lib/v2/scroll'

/*
 * Smooth scrolling as in the approved mockup: Lenis driven by GSAP's ticker so
 * scroll and every ScrollTrigger move on the same frame, with in-page anchor
 * links offset for the fixed nav. Skipped under reduced motion and on touch
 * devices, where the native scroll is better; lib/v2/scroll falls back for them.
 */
export function LenisProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    if (!wantsSmoothScroll()) return

    gsap.registerPlugin(ScrollTrigger)
    const lenis = new Lenis({ autoRaf: false, anchors: { offset: -90 }, lerp: 0.085 })
    const tick = (time: number) => lenis.raf(time * 1000)
    lenis.on('scroll', ScrollTrigger.update)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    setLenis(lenis)

    return () => {
      gsap.ticker.remove(tick)
      setLenis(null)
      lenis.destroy()
    }
  }, [])

  return <>{children}</>
}
