'use client'

import { useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'

/*
 * Wrapper for the Work pages (index and case study). Runs the shared reveals
 * on whatever it wraps: .ph headings rise line by line, .rv blocks rise in
 * groups. Re-runs (revert, then rebuild) when `id` changes, so moving from one
 * case study to the next animates again. ContactSky and SiteFooter own theirs.
 */
export function WorkPage({ children, id }: { children: React.ReactNode; id: string }) {
  const root = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      gsap.registerPlugin(ScrollTrigger, SplitText)
      const html = document.documentElement
      html.classList.add('gs')
      const E = 'expo.out'
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.utils.toArray<HTMLElement>('.ph').forEach((ph) => {
          const h = ph.querySelector('h1,h2')
          const rest = ph.querySelectorAll('.eyebrow,:scope>.lede,:scope>.btn,:scope>div>.lede')
          if (h)
            SplitText.create(h, {
              type: 'lines',
              mask: 'lines',
              autoSplit: true,
              onSplit: (s) =>
                gsap.from(s.lines, { yPercent: 110, duration: 1.2, ease: E, stagger: 0.1, scrollTrigger: { trigger: ph, start: 'top 86%', once: true } }),
            })
          gsap.from(rest, { y: 22, opacity: 0, duration: 1, ease: E, stagger: 0.08, delay: 0.2, scrollTrigger: { trigger: ph, start: 'top 86%', once: true } })
        })
        ScrollTrigger.batch('.rv', {
          start: 'top 88%',
          once: true,
          onEnter: (b) => gsap.fromTo(b, { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, ease: E, stagger: 0.08, overwrite: 'auto' }),
        })
      })
      const refresh = () => ScrollTrigger.refresh()
      document.fonts?.ready.then(refresh)
      return () => {
        mm.revert()
        html.classList.remove('gs')
      }
    },
    { scope: root, dependencies: [id], revertOnUpdate: true },
  )

  return (
    <div ref={root} className="v2 v2-page v2-work" data-work={id}>
      {children}
    </div>
  )
}
