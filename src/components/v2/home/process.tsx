'use client'

import Image from 'next/image'
import { useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { wantsSmoothScroll } from '@/lib/v2/scroll'
import { STEPS } from '@/lib/v2/home-data'

/*
 * How we work. On wide screens the section holds while the black line runs
 * through the four stages; elsewhere the line draws once as it enters.
 */
export function Process() {
  const ref = useRef<HTMLElement>(null)
  useGSAP(
    () => {
      gsap.registerPlugin(ScrollTrigger)
      const proc = ref.current!
      const steps = proc.querySelector<HTMLElement>('.steps')!
      const sts = [...steps.children] as HTMLElement[]
      const mm = gsap.matchMedia()
      mm.add({ motion: '(prefers-reduced-motion: no-preference)', huge: '(min-width:1101px)' }, (ctx) => {
        const { motion, huge } = ctx.conditions as { motion: boolean; huge: boolean }
        const light = (v: number) => sts.forEach((s, i) => s.classList.toggle('on', v >= i / 4 - 0.001))
        if (huge && motion) {
          gsap.set(sts.slice(1), { opacity: 0.4, y: 26 })
          const tl = gsap.timeline({
            defaults: { ease: 'power2.out' },
            scrollTrigger: { trigger: proc, pin: true, pinType: wantsSmoothScroll() ? 'transform' : 'fixed', scrub: 0.6, invalidateOnRefresh: true, start: () => 'top ' + Math.max(96, (window.innerHeight - proc.offsetHeight) / 2), end: '+=130%' },
            onUpdate: () => light(+gsap.getProperty(steps, '--pp')),
          })
          tl.fromTo(steps, { '--pp': 0 }, { '--pp': 1, ease: 'none', duration: 4 }, 0)
          sts.slice(1).forEach((s, i) => tl.to(s, { opacity: 1, y: 0, duration: 0.7 }, i + 1))
          tl.to({}, { duration: 0.6 })
          return
        }
        ScrollTrigger.create({
          trigger: steps,
          start: 'top 80%',
          once: true,
          onEnter: () => {
            gsap.fromTo(steps, { '--pp': 0 }, { '--pp': 1, duration: motion ? 1.6 : 0, ease: 'power2.inOut', onUpdate: () => light(+gsap.getProperty(steps, '--pp')) })
            if (motion) gsap.from(sts, { y: 30, autoAlpha: 0, duration: 1, ease: 'expo.out', stagger: 0.12 })
          },
        })
      })
      return () => mm.revert()
    },
    { scope: ref },
  )
  return (
    <section ref={ref} className="blk" id="process" aria-labelledby="pr-t" style={{ paddingTop: 0 }}>
      <div className="wrap">
        <div className="ph">
          <div>
            <p className="eyebrow">How we work</p>
            <h2 className="disp" id="pr-t">
              From first call to launch day, and after.
            </h2>
          </div>
          <a className="btn btn-line" href="#contact">
            Book a 15-minute call
          </a>
        </div>
        <ol className="steps pics">
          {STEPS.map((s) => (
            <li className="st" key={s.num}>
              <div className="pic">
                <Image src={s.img} alt={s.alt} fill sizes="(max-width: 760px) 84vw, (max-width: 1100px) 50vw, 25vw" />
              </div>
              <h3>{s.title}</h3>
              <em>{s.sub}</em>
              <p>{s.blurb}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
