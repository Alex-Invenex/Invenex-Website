'use client'

import { useRef } from 'react'
import { gsap } from 'gsap'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'
import { SmartLink } from '../smart-link'
import { ArrowIcon } from '../icons'

/*
 * The opening of every inner page: an eyebrow, a large headline that rises
 * line by line on arrival, a lede set to the right, optional actions and an
 * optional back link. Children render under it (a picture frame, a stat row).
 * Not a scroll reveal: it plays once the page is shown.
 */
export function PageHead({
  eyebrow,
  title,
  lede,
  actions,
  back,
  children,
  id = 'page-h',
}: {
  eyebrow: string
  title: React.ReactNode
  lede?: React.ReactNode
  actions?: React.ReactNode
  back?: { href: string; label: string }
  children?: React.ReactNode
  id?: string
}) {
  const root = useRef<HTMLElement>(null)
  useGSAP(
    () => {
      gsap.registerPlugin(SplitText)
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const h = SplitText.create('h1', { type: 'lines', mask: 'lines' })
        gsap
          .timeline({ defaults: { ease: 'expo.out' } })
          .from(h.lines, { yPercent: 112, duration: 1.4, stagger: 0.1 }, 0.1)
          .from('.ih-eb, .ih-back', { y: 16, opacity: 0, duration: 1 }, 0)
          .from('.ih-lede, .ih-act > *', { y: 24, opacity: 0, duration: 1.1, stagger: 0.07 }, 0.45)
          .from('.ih-below', { y: 60, opacity: 0, duration: 1.4 }, 0.55)
      })
      return () => mm.revert()
    },
    { scope: root },
  )
  return (
    <section ref={root} className="ihead" aria-labelledby={id}>
      <div className="wrap">
        {back && (
          <SmartLink className="ih-back" href={back.href}>
            <ArrowIcon /> {back.label}
          </SmartLink>
        )}
        <p className="eyebrow ih-eb">{eyebrow}</p>
        <h1 id={id}>{title}</h1>
        {(lede || actions) && (
          <div className="ih-foot">
            {lede && <p className="ih-lede">{lede}</p>}
            {actions && <div className="ih-act">{actions}</div>}
          </div>
        )}
      </div>
      {children && <div className="ih-below">{children}</div>}
    </section>
  )
}
