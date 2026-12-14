'use client'

import { useRef, useState } from 'react'
import { gsap } from 'gsap'
import { useGSAP } from '@gsap/react'
import { CLIENT_WALL, workByKey } from '@/lib/v2/home-data'

/*
 * The client wall: twelve names that fill in cell by cell as the wall enters.
 * With a mouse, a studio shot of the hovered client's site follows the pointer.
 */
export function ClientWall() {
  const ref = useRef<HTMLElement>(null)
  const [hot, setHot] = useState<string | null>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('#names a', {
          opacity: 0,
          y: 26,
          duration: 0.9,
          ease: 'expo.out',
          stagger: { each: 0.045, grid: 'auto', from: 'start' },
          scrollTrigger: { trigger: '#names', start: 'top 86%', once: true },
        })
      })
      mm.add('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
        const wall = ref.current!.querySelector<HTMLElement>('#names')!
        const peek = ref.current!.querySelector<HTMLElement>('.peek')!
        const x = gsap.quickTo(peek, 'x', { duration: 0.55, ease: 'power3.out' })
        const y = gsap.quickTo(peek, 'y', { duration: 0.55, ease: 'power3.out' })
        const r = gsap.quickTo(peek, 'rotation', { duration: 0.8, ease: 'power3.out' })
        let lastX = 0
        const move = (e: PointerEvent) => {
          const b = wall.getBoundingClientRect()
          x(e.clientX - b.left)
          y(e.clientY - b.top)
          // a slight lean in the direction of travel
          r(gsap.utils.clamp(-8, 8, (e.clientX - lastX) * 0.6))
          lastX = e.clientX
        }
        const enter = (e: PointerEvent) => {
          const b = wall.getBoundingClientRect()
          gsap.set(peek, { x: e.clientX - b.left, y: e.clientY - b.top })
          lastX = e.clientX
          gsap.to(peek, { scale: 1, autoAlpha: 1, duration: 0.45, ease: 'power3.out', overwrite: 'auto' })
        }
        const leave = () => {
          gsap.to(peek, { scale: 0.6, autoAlpha: 0, duration: 0.35, ease: 'power2.in', overwrite: 'auto' })
          setHot(null)
        }
        wall.addEventListener('pointermove', move)
        wall.addEventListener('pointerenter', enter)
        wall.addEventListener('pointerleave', leave)
        return () => {
          wall.removeEventListener('pointermove', move)
          wall.removeEventListener('pointerenter', enter)
          wall.removeEventListener('pointerleave', leave)
        }
      })
      return () => mm.revert()
    },
    { scope: ref },
  )

  return (
    <section ref={ref} className="clients" aria-labelledby="cl-t">
      <div className="wrap">
        <div className="top rv">
          <p id="cl-t">Businesses we have designed and built for</p>
          <span>India · United Arab Emirates</span>
        </div>
        <div className="names" id="names">
          {CLIENT_WALL.map((k) => {
            const w = workByKey(k)
            return (
              <a href={w.url} target="_blank" rel="noopener noreferrer" key={k} onPointerEnter={() => setHot(k)} className={hot === k ? 'hot' : undefined}>
                <span>
                  {w.name}
                  <small>{w.label}</small>
                </span>
              </a>
            )
          })}
          <div className="peek" aria-hidden="true">
            {CLIENT_WALL.map((k) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={k} src={`/home/work/${k}-s.jpg`} alt="" loading="lazy" decoding="async" className={hot === k ? 'on' : undefined} />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
