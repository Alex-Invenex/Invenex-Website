'use client'

import Image from 'next/image'
import { useRef } from 'react'
import type { CSSProperties } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'
import { SmartLink } from '../smart-link'
import { ArrowIcon, OutIcon } from '../icons'
import { heroShot, type WorkCase } from '@/lib/v2/work-data'

/*
 * Case study hero: a field in the client colour with the studio shot behind
 * the words. The image settles in, the title rises line by line, the rest
 * follows; the shot drifts slowly as the page scrolls.
 */
export function CaseHero({ c }: { c: WorkCase }) {
  const root = useRef<HTMLElement>(null)
  const style = { '--pb': c.bg, '--pf': c.dark ? '#FFFFFF' : '#0E0E0E' } as CSSProperties
  const intro = c.excerpt

  useGSAP(
    () => {
      gsap.registerPlugin(ScrollTrigger, SplitText)
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const h = SplitText.create('h1', { type: 'lines', mask: 'lines' })
        gsap
          .timeline({ defaults: { ease: 'expo.out' } })
          .from('.vis img', { scale: 1.08, duration: 2 }, 0)
          .from(h.lines, { yPercent: 110, duration: 1.3, stagger: 0.1 }, 0.15)
          .from('small, p, .cta .btn, .crumb, .meta span', { y: 22, opacity: 0, duration: 1, stagger: 0.05 }, 0.35)
        gsap.to('.vis img', {
          yPercent: 6,
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
        })
      })
      return () => mm.revert()
    },
    { scope: root, dependencies: [c.slug], revertOnUpdate: true },
  )

  return (
    <section ref={root} className={'chero' + (c.dark ? ' dk' : '') + (c.feat ? '' : ' side')} style={style} aria-labelledby="c-h">
      <div className="vis">
        <Image src={heroShot(c)} alt={`${c.name} on a device in a studio shot`} fill sizes="100vw" priority />
      </div>
      <div className="tx">
        <SmartLink className="crumb" href="/portfolio">
          <ArrowIcon /> All work
        </SmartLink>
        <div>
          <small>{c.what}</small>
          <h1 id="c-h">{c.name}</h1>
          <p>{intro}</p>
          <div className="cta">
            <a className="btn btn-fill" href={c.url} target="_blank" rel="noopener">
              Visit the live site <OutIcon />
            </a>
            <a className="btn btn-line" href="#contact">
              Start a project like this
            </a>
          </div>
        </div>
        {c.tech && (
          <div className="meta" role="group" aria-label="Built with">
            {c.tech.map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
