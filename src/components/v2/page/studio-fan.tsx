'use client'

import Image from 'next/image'
import { useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { workByKey } from '@/lib/v2/home-data'

/*
 * A fan of studio shots set in 3D: the cards stand in an arc, turned towards
 * the middle, and open out flat as the page scrolls past; with a mouse the
 * whole set leans after the pointer. Real client shots only (public/home/work).
 * Under reduced motion it is a still arc.
 */
export function StudioFan({ keys, label = 'Client websites in studio shots' }: { keys: string[]; label?: string }) {
  const root = useRef<HTMLDivElement>(null)
  const mid = (keys.length - 1) / 2

  useGSAP(
    () => {
      gsap.registerPlugin(ScrollTrigger)
      const cards = gsap.utils.toArray<HTMLElement>('.fc-card')
      const set = root.current!.querySelector<HTMLElement>('.fc-set')!
      const arc = (spread: number, turn: number, depth: number) => ({
        xPercent: (i: number) => -50 + (i - mid) * spread,
        rotationY: (i: number) => (mid - i) * turn,
        z: (i: number) => -Math.abs(i - mid) * depth,
      })
      gsap.set(cards, { ...arc(62, 24, 170), yPercent: -50 })
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from(cards, { opacity: 0, y: 80, rotationX: -18, duration: 1.6, ease: 'expo.out', stagger: { each: 0.08, from: 'center' }, delay: 0.5 })
        gsap.to(cards, {
          ...arc(78, 8, 60),
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top 75%', end: 'bottom 20%', scrub: 0.8 },
        })
      })
      mm.add('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
        const rx = gsap.quickTo(set, 'rotationX', { duration: 1, ease: 'power3.out' })
        const ry = gsap.quickTo(set, 'rotationY', { duration: 1, ease: 'power3.out' })
        const move = (e: PointerEvent) => {
          ry((e.clientX / window.innerWidth - 0.5) * 10)
          rx((e.clientY / window.innerHeight - 0.5) * -6)
        }
        window.addEventListener('pointermove', move)
        return () => window.removeEventListener('pointermove', move)
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  return (
    <div ref={root} className="fan3d" role="img" aria-label={label}>
      <div className="fc-set">
        {keys.map((k, i) => (
          <div className="fc-card" key={k} style={{ zIndex: 10 - Math.abs(Math.round(i - mid)) }}>
            <Image src={`/home/work/${k}.jpg`} alt="" fill sizes="(max-width: 760px) 70vw, 36vw" priority={Math.abs(i - mid) < 1} />
            <span className="fc-n">{workByKey(k).name}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
