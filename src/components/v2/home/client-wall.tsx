'use client'

import { useRef } from 'react'
import { gsap } from 'gsap'
import { useGSAP } from '@gsap/react'
import { CLIENT_WALL, workByKey } from '@/lib/v2/home-data'

/* The client wall: twelve names that fill in cell by cell as the wall enters. */
export function ClientWall() {
  const ref = useRef<HTMLElement>(null)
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
              <a href={w.url} target="_blank" rel="noopener noreferrer" key={k}>
                <span>
                  {w.name}
                  <small>{w.label}</small>
                </span>
              </a>
            )
          })}
        </div>
      </div>
    </section>
  )
}
