'use client'

import Image from 'next/image'
import { useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { workByKey } from '@/lib/v2/home-data'
import { caseByKey } from '@/lib/v2/work-data'
import { SmartLink } from '../smart-link'

// the picture is cropped to the height of a phone, so it is drawn wider than the screen
const SIZES = '(max-width: 760px) 150vw, (orientation: portrait) 150vw, 100vw'
// a tiny copy of dusk.jpg, shown blurred until the real one is in
const BLUR =
  'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA0JCgsKCA0LCgsODg0PEyAVExISEyccHhcgLikxMC4pLSwzOko+MzZGNywtQFdBRkxOUlNSMj5aYVpQYEpRUk//2wBDAQ4ODhMREyYVFSZPNS01T09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT0//wAARCAAQABgDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDMu7ie+i+0HyzG24oUABUAZKnue1QaLBpd9NHDdTraSycosg4cnsCOB+Nc7bzgx7WZsg/hVxZo3VeVUqu0fLkYq3U7kWSOpvv7I0yJnlkW6ZVYiOKQMqkdMn39KK4uXKJKC+7djAXnNFP2nYOVH//Z'

/*
 * One photo split into layers: the house at dusk with its lights off, the same
 * house at night, then the light of each room on black, added with `screen`.
 * [file, start, end] are fractions of the scroll. The stairs come first because
 * they are in frame on a phone too.
 */
const LIGHTS: [string, number, number][] = [
  ['stairs', 0.36, 0.4],
  ['slot', 0.43, 0.46],
  ['kitchen', 0.48, 0.52],
  ['door', 0.54, 0.57],
  ['terrace', 0.6, 0.66],
  ['side', 0.69, 0.72],
  ['up1', 0.74, 0.78],
  ['up2', 0.8, 0.86],
]
const LINES = ['Custom lighting, from Sharjah.', 'Every room, lit the way you want it.', 'The whole range, in one store.']

/*
 * Ziera sells lighting, so its project is shown by switching a house on. The
 * stage is held by CSS sticky. Without GSAP, or under reduced motion, it is one
 * still screen with every light on.
 */
export function ZieraLights() {
  const ref = useRef<HTMLElement>(null)
  // all layers are needed together, so they are asked for just before the section arrives
  const [near, setNear] = useState(false)
  useGSAP(
    () => {
      gsap.registerPlugin(ScrollTrigger)
      const root = ref.current!
      ScrollTrigger.create({ trigger: root, start: 'top 550%', once: true, onEnter: () => setNear(true) })
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const lines = gsap.utils.toArray<HTMLElement>('.zln span')
        const tl = gsap.timeline({
          defaults: { ease: 'sine.inOut' },
          scrollTrigger: { trigger: root, start: 'top top', end: 'bottom bottom', scrub: 0.5, invalidateOnRefresh: true },
        })
        tl.fromTo('.zcam', { scale: 1 }, { scale: 1.07, duration: 1, ease: 'none' }, 0)
        tl.fromTo('.znight', { opacity: 0 }, { opacity: 1, duration: 0.28 }, 0.05)
        LIGHTS.forEach(([k, a, b]) => tl.fromTo(`.zl-${k}`, { opacity: 0 }, { opacity: 1, duration: b - a }, a))
        gsap.set(lines, { opacity: (i: number) => (i ? 0 : 1) })
        ;[0.34, 0.78].forEach((at, i) => {
          tl.to(lines[i], { opacity: 0, duration: 0.02 }, at)
          tl.to(lines[i + 1], { opacity: 1, duration: 0.03 }, at + 0.02)
        })
      })
      return () => mm.revert()
    },
    { scope: ref },
  )

  const { name } = workByKey('ziera')
  const loading = near ? 'eager' : 'lazy'
  return (
    <section ref={ref} className="zlights" aria-labelledby="z-t">
      <div className="zstage">
        <div className="zcam">
          <Image src="/home/ziera/dusk.jpg" alt="A modern house at night with the lights on in every room" placeholder="blur" blurDataURL={BLUR} fill sizes={SIZES} loading={loading} />
          <Image className="znight" src="/home/ziera/night.jpg" alt="" fill sizes={SIZES} loading={loading} />
          {LIGHTS.map(([k]) => (
            <Image key={k} className={`zl zl-${k}`} src={`/home/ziera/${k}.jpg`} alt="" fill sizes={SIZES} loading={loading} />
          ))}
        </div>
        <div className="zcap">
          <h3 id="z-t">{name}</h3>
          <div className="zside">
            <p className="zln">
              {LINES.map((l) => (
                <span key={l}>{l} </span>
              ))}
            </p>
            <SmartLink className="btn btn-wh" href={`/portfolio/${caseByKey('ziera').slug}`} aria-label={`See the project: ${name}`}>
              See the project
            </SmartLink>
          </div>
        </div>
      </div>
    </section>
  )
}
