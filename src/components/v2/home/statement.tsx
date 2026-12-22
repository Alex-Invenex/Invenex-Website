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
const FACTS = [
  { b: '12', span: 'Client projects live, from villa stays to marine stores' },
  { b: 'India + UAE', span: 'Kerala base, clients from Thrissur to Dubai and Sharjah' },
  { b: 'One team', span: 'Design, code and support under one roof, start to finish' },
]

/** The homepage band by default; inner pages pass their own words, highlights and facts. */
export function Statement({
  text = TEXT,
  highlight = ['India', 'UAE'],
  facts = FACTS,
  title = 'About Invenex',
}: {
  text?: string
  highlight?: string[]
  facts?: { b: string; span: string }[]
  title?: string
}) {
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
        // plain numbers count up as the facts arrive
        ref.current!.querySelectorAll<HTMLElement>('.facts b').forEach((b) => {
          const to = Number(b.textContent)
          if (!Number.isFinite(to) || to <= 0) return
          const o = { v: 0 }
          gsap.to(o, { v: to, duration: 1.6, ease: 'power3.out', onUpdate: () => {
              b.textContent = String(Math.round(o.v))
            }, scrollTrigger: { trigger: '.facts', start: 'top 88%', once: true } })
        })
      })
      return () => mm.revert()
    },
    { scope: ref },
  )
  return (
    <section ref={ref} className="say" aria-labelledby="say-t" style={{ marginTop: 'clamp(90px,9vw,140px)' }}>
      <div className="wrap">
        <h2 className="disp" id="say-t" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>
          {title}
        </h2>
        <p className="big" id="big">
          {text.split(' ').map((w, i) => (
            <span key={i} className={highlight.some((h) => w.replace(/[^\w]/g, '') === h) ? 'hl' : undefined}>
              {w}{' '}
            </span>
          ))}
        </p>
        {facts.length > 0 && (
          <div className="facts">
            {facts.map((f) => (
              <div className="rv" key={f.b}>
                <b>{f.b}</b>
                <span>{f.span}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
