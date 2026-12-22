'use client'

import Image from 'next/image'
import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { ONGOING, SERVICES } from '@/lib/v2/home-data'
import { ArrowIcon } from '../icons'
import { SmartLink } from '../smart-link'

/*
 * What we do: four names, one active at a time, with a picture and a line
 * of text that follow it. Wide screens hold the section and step through the
 * names with the scroll (or the pointer). Phones run through them once by
 * themselves; a tap picks a name, and a tap on the active name opens it.
 */
const PHONE = '(max-width: 760px)'

export function Services() {
  const ref = useRef<HTMLElement>(null)
  // the outgoing picture stays under the incoming one while it wipes in
  const [{ on, was }, setActive] = useState({ on: 0, was: -1 })
  const [touched, setTouched] = useState(false)
  // pictures that are clipped away never count as visible, so load them all as the section nears
  const [near, setNear] = useState(false)
  const pick = (i: number) => setActive((s) => (s.on === i ? s : { on: i, was: s.on }))

  useGSAP(
    () => {
      gsap.registerPlugin(ScrollTrigger)
      ScrollTrigger.create({ trigger: ref.current, start: 'top 250%', once: true, onEnter: () => setNear(true) })
      const mm = gsap.matchMedia()
      mm.add('(min-width:761px)', () => {
        let step = 0
        ScrollTrigger.create({
          trigger: '.svhold',
          start: 'top top',
          end: 'bottom bottom',
          onUpdate: (s) => {
            const i = Math.min(SERVICES.length - 1, Math.floor(s.progress * SERVICES.length))
            if (i !== step) pick((step = i))
          },
        })
      })
      return () => mm.revert()
    },
    { scope: ref },
  )

  // phones: one pass through the names while they are in view, ending on the first
  useEffect(() => {
    const pics = ref.current?.querySelector('.svpics')
    if (!pics || touched || !window.matchMedia(PHONE).matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let seen = false
    let turns = 0
    const io = new IntersectionObserver(([e]) => (seen = e.isIntersecting), { threshold: 0.5 })
    io.observe(pics)
    const timer = window.setInterval(() => {
      if (!seen) return
      turns += 1
      pick(turns % SERVICES.length)
      if (turns === SERVICES.length) window.clearInterval(timer)
    }, 2800)
    return () => {
      io.disconnect()
      window.clearInterval(timer)
    }
  }, [touched])

  const tap = (e: MouseEvent, i: number) => {
    if (!window.matchMedia(PHONE).matches) return
    setTouched(true)
    if (i === on) return
    e.preventDefault()
    pick(i)
  }

  return (
    <section ref={ref} className="sv" id="services" aria-labelledby="s-t">
      <div className="svhold">
        <div className="svpin wrap">
          <div className="svl">
            <h2 className="disp" id="s-t">What we do</h2>
            <ul className="svnames">
              {SERVICES.map((s, i) => (
                <li key={s.title}>
                  <SmartLink href={s.href} className={i === on ? 'on' : undefined} onPointerEnter={(e) => e.pointerType === 'mouse' && pick(i)} onFocus={(e) => e.currentTarget.matches(':focus-visible') && pick(i)} onClick={(e) => tap(e, i)}>
                    <svg viewBox="0 0 24 21" fill="none" stroke="currentColor" strokeWidth="2.3" aria-hidden="true">
                      <path d="M1 10.5h21M13 1.5l9 9-9 9" />
                    </svg>
                    {s.title}
                  </SmartLink>
                </li>
              ))}
            </ul>
            <div className="svd" aria-live={touched ? 'polite' : 'off'}>
              {SERVICES.map((s, i) => (
                <div key={s.title} className={i === on ? 'on' : undefined}>
                  <p>{s.blurb}</p>
                  <SmartLink href={s.href}>See {s.title.toLowerCase()}</SmartLink>
                </div>
              ))}
            </div>
          </div>
          <div className="svpics">
            {SERVICES.map((s, i) => (
              <figure key={s.title} className={i === on ? 'on' : i === was ? 'was' : undefined} style={{ '--op': s.focus } as React.CSSProperties}>
                <Image src={s.img} alt="" fill sizes="(max-width: 760px) 100vw, 60vw" loading={near ? 'eager' : 'lazy'} />
                <figcaption>{s.caption}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
      <div className="wrap">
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
