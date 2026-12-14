'use client'

import Image from 'next/image'
import { useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'
import { wantsSmoothScroll } from '@/lib/v2/scroll'
import { FEATURED, workByKey } from '@/lib/v2/home-data'
import { caseByKey } from '@/lib/v2/work-data'
import { ArrowIcon } from '../icons'
import { SmartLink } from '../smart-link'

/*
 * Featured projects. On wide screens the section pins and the panels travel
 * sideways under your scroll; on narrow screens (or without GSAP) they stack.
 */
export function Featured() {
  const ref = useRef<HTMLElement>(null)
  useGSAP(
    () => {
      gsap.registerPlugin(ScrollTrigger, SplitText)
      const E = 'expo.out'
      const feat = ref.current!
      const track = feat.querySelector<HTMLElement>('.track')!
      const pans = gsap.utils.toArray<HTMLElement>('.pan')
      const mm = gsap.matchMedia()
      mm.add({ motion: '(prefers-reduced-motion: no-preference)', wide: '(min-width:901px)', narrow: '(max-width:900px)' }, (ctx) => {
        const { motion, wide, narrow } = ctx.conditions as { motion: boolean; wide: boolean; narrow: boolean }
        if (wide) {
          const bar = feat.querySelector<HTMLElement>('.bar')!
          const count = feat.querySelector<HTMLElement>('.fc b')
          const n = pans.length
          const dist = () => track.scrollWidth - window.innerWidth
          const step = () => (n > 1 ? pans[1].offsetLeft - pans[0].offsetLeft : 0)
          // each panel comes to rest lined up with the heading, holds, then the next slides in
          const HOLD = 0.5
          const tl = gsap.timeline({
            defaults: { ease: 'none' },
            scrollTrigger: {
              trigger: feat,
              pin: '.feat .stk',
              // where Lenis drives the scroll, pin by transform: no position switch, so
              // no layout shift (CLS); with native scrolling, fixed pinning avoids jitter
              pinType: wantsSmoothScroll() ? 'transform' : 'fixed',
              start: 'top top',
              end: () => '+=' + dist() * 1.4,
              scrub: motion ? 0.7 : true,
              invalidateOnRefresh: true,
              onUpdate: (s) => {
                bar.style.setProperty('--fp', String(s.progress))
                if (count) count.textContent = String(Math.min(n, Math.round(s.progress * (n - 1)) + 1)).padStart(2, '0')
              },
            },
          })
          tl.to({}, { duration: HOLD })
          const words = pans.map((p) => SplitText.create(p.querySelector('h3'), { type: 'words', mask: 'words' }).words)
          for (let i = 1; i < n; i++) {
            tl.to(track, { x: () => -Math.min(i * step(), dist()), duration: 1, ease: motion ? 'power2.inOut' : 'none' })
            if (motion) {
              tl.fromTo(pans[i], { scale: 0.9, transformOrigin: '0% 50%' }, { scale: 1, duration: 1, ease: 'power2.out' }, '<')
              tl.from([...words[i], ...pans[i].querySelectorAll('.tx small, .tx p, .tx a')], { yPercent: 110, opacity: 0, duration: 0.55, ease: 'power3.out', stagger: 0.035 }, '<0.4')
            }
            tl.to({}, { duration: HOLD })
          }
          if (motion) {
            // the studio shots drift against the travel, so the laptops seem to sit deeper than the panels
            tl.fromTo(feat.querySelectorAll('.pan .vis img'), { xPercent: 2.2, scale: 1.06 }, { xPercent: -2.2, scale: 1.06, duration: tl.duration() }, 0)
            gsap.from([...words[0], ...pans[0].querySelectorAll('.tx small, .tx p, .tx a')], {
              yPercent: 110,
              opacity: 0,
              duration: 1.1,
              ease: E,
              stagger: 0.06,
              scrollTrigger: { trigger: feat, start: 'top 55%', toggleActions: 'play none none reverse' },
            })
          }
        }
        if (narrow && motion)
          pans.forEach((p) => {
            gsap.from(p, { y: 70, opacity: 0, duration: 1.1, ease: E, scrollTrigger: { trigger: p, start: 'top 88%', once: true } })
            gsap.fromTo(p.querySelector('.vis img'), { yPercent: -6, scale: 1.14 }, { yPercent: 6, scale: 1.14, ease: 'none', scrollTrigger: { trigger: p, start: 'top bottom', end: 'bottom top', scrub: true } })
          })
      })
      return () => mm.revert()
    },
    { scope: ref },
  )
  return (
    <section ref={ref} className="feat" id="featured" aria-labelledby="f-t">
      <div className="stk">
        <div className="wrap hd">
          <h2 className="disp" id="f-t">
            Featured projects
          </h2>
          <div className="fprog" aria-hidden="true">
            <span className="fc">
              <b>01</b> / {String(FEATURED.length).padStart(2, '0')}
            </span>
            <div className="bar">
              <i />
            </div>
          </div>
        </div>
        <div className="track">
          {FEATURED.map((f) => {
            const w = workByKey(f.key)
            return (
              <article className="pan" key={f.key} style={{ '--pb': f.bg, '--pf': f.fg } as React.CSSProperties}>
                <div className="tx">
                  <div>
                    <small>{w.what}</small>
                    <h3>{w.name}</h3>
                  </div>
                  <div>
                    <p>{f.blurb}</p>
                    <SmartLink href={`/portfolio/${caseByKey(f.key).slug}`}>
                      See the project <ArrowIcon />
                    </SmartLink>
                  </div>
                </div>
                <div className="vis">
                  <Image src={`/home/feat/${f.key}.jpg`} alt={`${w.name} website on a laptop and a phone`} width={1600} height={895} sizes="(max-width: 900px) 100vw, 84vw" />
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
