'use client'

import { useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'
import { Hero } from './hero'
import { ClientWall } from './client-wall'
import { Statement } from './statement'
import { WorkSlides } from './work-slides'
import { ZieraLights } from './ziera-lights'
import { Services } from './services'
import { Products } from './products'
import { Process } from './process'
import { Voices } from './voices'
import { GoogleReviews } from './google-reviews'
import { Reels } from './reels'
import { ContactSky } from './contact-sky'
import { getLenis } from '@/lib/v2/scroll'

/*
 * The redesigned homepage. Owns the motion shared by every section: section
 * headings rising line by line, .rv blocks rising in groups, buttons leaning
 * toward the pointer. Sections own their own motion. Marks <html> with .gs
 * while GSAP drives the page (the CSS keeps static fallbacks for :not(.gs)).
 */
export function HomePage() {
  const root = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      gsap.registerPlugin(ScrollTrigger, SplitText)
      const html = document.documentElement
      html.classList.add('gs')
      const E = 'expo.out'
      const mm = gsap.matchMedia()
      mm.add({ motion: '(prefers-reduced-motion: no-preference)', fine: '(hover:hover) and (pointer:fine)' }, (ctx) => {
        const { motion, fine } = ctx.conditions as { motion: boolean; fine: boolean }
        if (!motion) return
        // section headings: each line rises out of its own mask, the note and the button follow
        gsap.utils.toArray<HTMLElement>('.ph').forEach((ph) => {
          const h = ph.querySelector('h2')
          const rest = ph.querySelectorAll('.eyebrow,:scope>.lede,:scope>.btn')
          if (h)
            SplitText.create(h, {
              type: 'lines',
              mask: 'lines',
              autoSplit: true,
              onSplit: (s) => gsap.from(s.lines, { yPercent: 108, duration: 1.2, ease: E, stagger: 0.1, scrollTrigger: { trigger: ph, start: 'top 86%', once: true } }),
            })
          gsap.from(rest, { y: 22, opacity: 0, duration: 1, ease: E, stagger: 0.08, delay: 0.2, scrollTrigger: { trigger: ph, start: 'top 86%', once: true } })
        })
        // everything else marked .rv rises in small groups as it enters
        ScrollTrigger.batch('.rv', { start: 'top 88%', once: true, onEnter: (b) => gsap.to(b, { opacity: 1, y: 0, duration: 1.1, ease: E, stagger: 0.09, overwrite: true }) })
        // buttons lean toward the pointer
        if (fine)
          gsap.utils.toArray<HTMLElement>('.btn-pri,.btn-ink,.btn-wh').forEach((b) => {
            const qx = gsap.quickTo(b, 'x', { duration: 0.5, ease: 'power3' })
            const qy = gsap.quickTo(b, 'y', { duration: 0.5, ease: 'power3' })
            b.addEventListener('pointermove', (e) => {
              const r = b.getBoundingClientRect()
              qx((e.clientX - r.left - r.width / 2) * 0.22)
              qy((e.clientY - r.top - r.height / 2) * 0.3)
            })
            b.addEventListener('pointerleave', () => {
              qx(0)
              qy(0)
            })
          })
      })
      // dev-only hook for the e2e leak test
      if (process.env.NODE_ENV !== 'production') {
        const w = window as unknown as { __st: () => number; __stKept: () => number }
        w.__st = () => ScrollTrigger.getAll().length
        // play-once triggers remove themselves when they fire, so only the rest are a stable count
        w.__stKept = () => ScrollTrigger.getAll().filter((t) => !t.vars.once).length
      }
      const refresh = () => ScrollTrigger.refresh()
      window.addEventListener('load', refresh)
      // arriving at /#section from another page: the browser jumps before the
      // page has its full height (pins, images, fonts), so for a few seconds,
      // each time the page settles to a new size, re-measure and land again.
      // Any wheel, touch, key or click from the visitor ends this at once.
      const id = decodeURIComponent(location.hash.slice(1))
      let live = true
      const undo: (() => void)[] = []
      if (id && document.getElementById(id)) {
        const land = () => {
          const el = document.getElementById(id)
          if (!live || !el) return
          // measured from the real scroll position: a refresh moves the page
          // without telling Lenis, so its own idea of the position can be stale
          // a pinned section (Process) lands where its pin starts, so it shows centred from its first step
          const pin = ScrollTrigger.getAll().find((t) => t.pin === el)
          // the full-screen sections fill the window from its top edge; the rest clear the nav
          const y = pin ? pin.start : el.getBoundingClientRect().top + window.scrollY - (el.matches('.wslides,.sv') ? 0 : 90)
          const l = getLenis()
          if (l) {
            // Lenis measures the page a moment late and never scrolls past its last
            // measurement, so a lower section would be cut short without this
            l.resize()
            l.scrollTo(y, { immediate: true, force: true })
          } else window.scrollTo(0, y)
        }
        let timer = 0
        const ro = new ResizeObserver(() => {
          clearTimeout(timer)
          timer = window.setTimeout(() => {
            refresh()
            land()
          }, 150)
        })
        ro.observe(root.current!)
        const quit = () => {
          live = false
          ro.disconnect()
          clearTimeout(timer)
        }
        const end = window.setTimeout(quit, 4000)
        const events = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const
        events.forEach((ev) => window.addEventListener(ev, quit, { passive: true }))
        undo.push(() => {
          quit()
          clearTimeout(end)
          events.forEach((ev) => window.removeEventListener(ev, quit))
        })
        ;(document.fonts?.ready ?? Promise.resolve()).then(() => {
          refresh()
          requestAnimationFrame(land)
        })
      } else {
        document.fonts?.ready.then(refresh)
      }
      return () => {
        live = false
        undo.forEach((f) => f())
        window.removeEventListener('load', refresh)
        mm.revert()
        html.classList.remove('gs')
      }
    },
    { scope: root },
  )

  return (
    <div ref={root} className="v2 v2-page">
      <Hero />
      <ClientWall />
      <Statement />
      <WorkSlides />
      <ZieraLights />
      <Services />
      <Products />
      <Process />
      <Voices />
      <GoogleReviews />
      <Reels />
      <ContactSky />
    </div>
  )
}
