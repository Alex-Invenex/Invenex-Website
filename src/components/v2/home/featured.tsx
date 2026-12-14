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
          const dist = () => track.scrollWidth - window.innerWidth
          const travel = gsap.to(track, {
            x: () => -dist(),
            ease: 'none',
            scrollTrigger: {
              trigger: feat,
              pin: '.feat .stk',
              // where Lenis drives the scroll, pin by transform: no position switch, so
              // no layout shift (CLS); with native scrolling, fixed pinning avoids jitter
              pinType: wantsSmoothScroll() ? 'transform' : 'fixed',
              start: 'top top',
              end: () => '+=' + dist(),
              scrub: motion ? 0.7 : true,
              invalidateOnRefresh: true,
              onUpdate: (s) => bar.style.setProperty('--fp', String(s.progress)),
            },
          })
          if (motion)
            pans.forEach((p, i) => {
              const img = p.querySelector('.vis img')
              const tx = p.querySelector('.tx')!
              // the studio shot drifts against the travel, so the laptop seems to sit deeper than the panel
              gsap.fromTo(img, { xPercent: 2.2, scale: 1.06 }, { xPercent: -2.2, scale: 1.06, ease: 'none', scrollTrigger: { trigger: p, containerAnimation: travel, start: 'left right', end: 'right left', scrub: true } })
              if (i)
                gsap.fromTo(p, { scale: 0.9, transformOrigin: '0% 50%' }, { scale: 1, ease: 'none', scrollTrigger: { trigger: p, containerAnimation: travel, start: 'left right', end: 'left 35%', scrub: true } })
              const words = SplitText.create(p.querySelector('h3'), { type: 'words', mask: 'words' })
              gsap.from([...words.words, ...tx.querySelectorAll('small,p,a')], {
                yPercent: 110,
                opacity: 0,
                duration: 1.1,
                ease: E,
                stagger: 0.06,
                scrollTrigger: i
                  ? { trigger: p, containerAnimation: travel, start: 'left 72%', toggleActions: 'play none none reverse' }
                  : { trigger: feat, start: 'top 55%', toggleActions: 'play none none reverse' },
              })
            })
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
          <div className="bar" aria-hidden="true">
            <i />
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
