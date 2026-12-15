'use client'

import Image from 'next/image'
import { useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import type { Pic } from './service-data'

/*
 * A studio shot in a plain rounded frame. As it enters, the frame opens from
 * the bottom and the shot settles from a slight zoom; while it crosses the
 * screen the shot drifts inside the frame (scrubbed). Reduced motion: still.
 */
export function ParallaxPic({
  pic,
  className = '',
  sizes,
  priority,
  reveal = true,
}: {
  pic: Pic
  className?: string
  sizes: string
  priority?: boolean
  /** Open the frame as it scrolls in (off for pictures already on screen). */
  reveal?: boolean
}) {
  const ref = useRef<HTMLDivElement>(null)
  useGSAP(
    () => {
      gsap.registerPlugin(ScrollTrigger)
      const el = ref.current!
      const img = el.querySelector('.pp-in')
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(img, { yPercent: -7 }, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } })
        if (reveal) {
          const r = getComputedStyle(el).borderTopLeftRadius
          gsap.fromTo(
            el,
            { clipPath: `inset(18% 6% 0% 6% round ${r})` },
            { clipPath: `inset(0% 0% 0% 0% round ${r})`, duration: 1.5, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } },
          )
          gsap.from(el.querySelector('img'), { scale: 1.2, duration: 1.9, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } })
        }
      })
      return () => mm.revert()
    },
    { scope: ref },
  )
  return (
    <div ref={ref} className={'sv-pic ' + className}>
      <div className="pp-in">
        <Image src={pic.src} alt={pic.alt} width={pic.w} height={pic.h} sizes={sizes} priority={priority} />
      </div>
    </div>
  )
}
