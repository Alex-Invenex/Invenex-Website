'use client'

import { useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

/*
 * The dark statement band. Its words light up in reading order as it crosses
 * the screen; "India" and "UAE" light in the current client's colour.
 */
const TEXT =
  'We design, build and look after websites, online stores and apps for businesses across India and the UAE, from the first sketch to years after launch.'

export function Statement() {
  const ref = useRef<HTMLElement>(null)
  useGSAP(
    () => {
      gsap.registerPlugin(ScrollTrigger)
      const words = gsap.utils.toArray<HTMLElement>('#big span')
      const mm = gsap.matchMedia()
      mm.add({ motion: '(prefers-reduced-motion: no-preference)' }, (ctx) => {
        const { motion } = ctx.conditions as { motion: boolean }
        if (!motion) {
          words.forEach((w) => w.classList.add('on'))
          return
        }
        ScrollTrigger.create({
          trigger: '#big',
          start: 'top 80%',
          end: 'bottom 42%',
          scrub: true,
          onUpdate: (s) => {
            const lit = Math.round(s.progress * words.length)
            words.forEach((w, i) => w.classList.toggle('on', i < lit))
          },
        })
        // the band opens out from a narrow card to the full width as it rises
        gsap.fromTo(
          ref.current,
          { clipPath: 'inset(6% 2.5% 0% 2.5% round 64px)' },
          { clipPath: 'inset(0% 0% 0% 0% round 32px)', ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top bottom', end: 'top 20%', scrub: true } },
        )
        const n16 = ref.current!.querySelector('.facts b')!
        const o = { v: 0 }
        gsap.to(o, { v: 16, duration: 1.6, ease: 'power3.out', onUpdate: () => {
            n16.textContent = String(Math.round(o.v))
          }, scrollTrigger: { trigger: '.facts', start: 'top 88%', once: true } })
      })
      return () => mm.revert()
    },
    { scope: ref },
  )
  return (
    <section ref={ref} className="say" aria-labelledby="say-t" style={{ marginTop: 'clamp(90px,9vw,140px)' }}>
      <div className="wrap">
        <h2 className="disp" id="say-t" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>
          What we do
        </h2>
        <p className="big" id="big">
          {TEXT.split(' ').map((w, i) => (
            <span key={i} className={/India|UAE/.test(w) ? 'hl' : undefined}>
              {w}{' '}
            </span>
          ))}
        </p>
        <div className="facts">
          <div className="rv">
            <b>16</b>
            <span>Client projects live, from villa stays to marine stores</span>
          </div>
          <div className="rv">
            <b>India + UAE</b>
            <span>Kerala base, clients from Thrissur to Dubai and Sharjah</span>
          </div>
          <div className="rv">
            <b>One team</b>
            <span>Design, code and support under one roof, start to finish</span>
          </div>
        </div>
      </div>
    </section>
  )
}
