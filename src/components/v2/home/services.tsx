'use client'

import Image from 'next/image'
import { SmartLink } from '../smart-link'
import { useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { ONGOING, SERVICES } from '@/lib/v2/home-data'
import { ArrowIcon } from '../icons'

/*
 * Four services, each with a studio render in an evenly rounded frame.
 * Cards rise as they enter, each picture unmasks from the bottom and settles
 * from a slight zoom; on a mouse, cards tilt toward the pointer.
 */
const R = '26px'

export function Services() {
  const ref = useRef<HTMLElement>(null)
  useGSAP(
    () => {
      gsap.registerPlugin(ScrollTrigger)
      const E = 'expo.out'
      const mm = gsap.matchMedia()
      mm.add({ motion: '(prefers-reduced-motion: no-preference)', fine: '(hover:hover) and (pointer:fine)' }, (ctx) => {
        const { motion, fine } = ctx.conditions as { motion: boolean; fine: boolean }
        if (!motion) return
        gsap.set('.sc', { opacity: 0, y: 80 })
        gsap.set('.sc .pic', { clipPath: `inset(100% 0% 0% 0% round ${R})` })
        ScrollTrigger.batch('.sc', {
          start: 'top 90%',
          once: true,
          onEnter: (b) =>
            b.forEach((c, i) => {
              const d = i * 0.11
              gsap.to(c, { opacity: 1, y: 0, duration: 1.2, ease: E, delay: d })
              gsap.to(c.querySelector('.pic'), { clipPath: `inset(0% 0% 0% 0% round ${R})`, duration: 1.4, ease: 'expo.inOut', delay: d + 0.1 })
              gsap.from(c.querySelector('.pic img'), { scale: 1.35, duration: 1.8, ease: E, delay: d + 0.1, clearProps: 'transform' })
            }),
        })
        if (fine)
          gsap.utils.toArray<HTMLElement>('.sc').forEach((c) => {
            gsap.set(c, { transformPerspective: 1000 })
            const rx = gsap.quickTo(c, 'rotationX', { duration: 0.7, ease: 'power3' })
            const ry = gsap.quickTo(c, 'rotationY', { duration: 0.7, ease: 'power3' })
            c.addEventListener('pointermove', (e) => {
              const r = c.getBoundingClientRect()
              ry(((e.clientX - r.left) / r.width - 0.5) * 7)
              rx(-((e.clientY - r.top) / r.height - 0.5) * 7)
            })
            c.addEventListener('pointerleave', () => {
              rx(0)
              ry(0)
            })
          })
      })
      return () => mm.revert()
    },
    { scope: ref },
  )
  return (
    <section ref={ref} className="blk" id="services" aria-labelledby="s-t" style={{ paddingTop: 0 }}>
      <div className="wrap">
        <div className="ph">
          <div>
            <p className="eyebrow">What we do</p>
            <h2 className="disp" id="s-t">
              Four things, done properly.
            </h2>
          </div>
          <p className="lede">From a first website to a platform your whole business runs on, the same team designs it, builds it and looks after it.</p>
        </div>
        <div className="svc">
          {SERVICES.map((s) => (
            <SmartLink className="sc" href={s.href} key={s.title}>
              <div className="pic">
                <Image src={s.img} alt="" width={1000} height={800} sizes="(max-width: 760px) 100vw, (max-width: 1100px) 50vw, 25vw" />
              </div>
              <div className="body">
                <small>{s.sub}</small>
                <h3>{s.title}</h3>
                <p>{s.blurb}</p>
                <div className="tags">
                  {s.tags.map((t) => (
                    <span key={t}>{t}</span>
                  ))}
                </div>
              </div>
              <span className="go">
                <ArrowIcon />
              </span>
            </SmartLink>
          ))}
        </div>
        <div className="ongoing rv">
          <p>Ongoing, every month</p>
          <div>
            {ONGOING.map((o) => (
              <SmartLink href={o.href} key={o.title}>
                {o.title} <ArrowIcon />
              </SmartLink>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
