'use client'

import Image from 'next/image'
import { useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { getLenis } from '@/lib/v2/scroll'
import { SLIDES, WORK, workByKey } from '@/lib/v2/home-data'
import { caseByKey } from '@/lib/v2/work-data'
import { SmartLink } from '../smart-link'

/*
 * Selected work. On wide screens each project fills the screen and the next one
 * slides up over it; the stage is held by CSS sticky, so nothing is pinned by
 * script. On phones (and without GSAP) the same slides are one swipe row.
 */
export function WorkSlides() {
  const ref = useRef<HTMLElement>(null)
  // the slides wait outside a clipped stage, where lazy images would only load
  // once visible, so they are asked for when the section comes near
  const [near, setNear] = useState(false)
  useGSAP(
    () => {
      gsap.registerPlugin(ScrollTrigger)
      const root = ref.current!
      ScrollTrigger.create({ trigger: root, start: 'top 250%', once: true, onEnter: () => setNear(true) })
      const mm = gsap.matchMedia()
      mm.add({ wide: '(min-width:761px)', motion: '(prefers-reduced-motion: no-preference)' }, (ctx) => {
        const { wide, motion } = ctx.conditions as { wide: boolean; motion: boolean }
        if (!wide) return
        const slides = gsap.utils.toArray<HTMLElement>('.wsl')
        const bars = gsap.utils.toArray<HTMLElement>('.wbar i')
        const tl = gsap.timeline({
          defaults: { ease: motion ? 'power1.inOut' : 'steps(1)', duration: 0.7 },
          scrollTrigger: { trigger: root, start: 'top top', end: 'bottom bottom', scrub: motion ? 0.5 : true, invalidateOnRefresh: true },
        })
        gsap.set(bars[0], { '--f': 1 })
        gsap.set(slides.slice(1), { autoAlpha: 0 })
        slides.slice(1).forEach((s, i) => {
          // each project holds still, then the next one covers it
          const at = i + 0.3
          const prev = slides[i]
          tl.set(s, { autoAlpha: 1 }, at)
          tl.fromTo(s, { yPercent: 100 }, { yPercent: 0 }, at)
          tl.fromTo(s.querySelector('.im'), { yPercent: -55 }, { yPercent: 0 }, at)
          tl.fromTo(bars[i + 1], { '--f': 0 }, { '--f': 1 }, at)
          if (motion) tl.to(prev.querySelector('.im'), { scale: 1.08 }, at)
          tl.to(prev.querySelector('.dim'), { opacity: 0.55 }, at)
          tl.set(prev, { autoAlpha: 0 }, i + 1)
        })
      })
      return () => mm.revert()
    },
    { scope: ref },
  )

  const go = (i: number) => {
    const root = ref.current!
    const y = root.getBoundingClientRect().top + window.scrollY + ((root.offsetHeight - window.innerHeight) * i) / (SLIDES.length - 1)
    const l = getLenis()
    if (l) l.scrollTo(y, { duration: 1.2 })
    else window.scrollTo({ top: y, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }

  return (
    <section ref={ref} className="wslides" id="work" aria-labelledby="w-t" style={{ '--n': SLIDES.length } as React.CSSProperties}>
      <div className="wtop">
        <h2 id="w-t">Selected work</h2>
        <SmartLink href="/portfolio">See all {WORK.length} projects</SmartLink>
      </div>
      <div className="wstage">
        {SLIDES.map((s) => {
          const { name } = workByKey(s.key)
          return (
            <article className="wsl" key={s.key} style={{ '--c': s.bg, '--w': s.width, '--mp': s.focus, '--tw': s.text } as React.CSSProperties}>
              <div className="im">
                <Image src={`/home/slides/${s.key}.jpg`} alt={s.alt} width={s.w} height={s.h} sizes="(max-width: 760px) 820px, 120vw" loading={near ? 'eager' : 'lazy'} />
              </div>
              <div className="txt">
                <h3>{name}</h3>
                <p>{s.blurb}</p>
                <SmartLink className="btn btn-wh" href={`/portfolio/${caseByKey(s.key).slug}`} aria-label={`See the project: ${name}`}>
                  See the project
                </SmartLink>
              </div>
              <div className="dim" />
            </article>
          )
        })}
        <div className="wbar">
          {SLIDES.map((s, i) => (
            <button type="button" key={s.key} aria-label={`Show ${workByKey(s.key).name}`} onClick={() => go(i)}>
              <i />
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
