'use client'

import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { useGSAP } from '@gsap/react'
import { socialLinks } from '@/lib/constants'
import { REELS } from '@/lib/v2/home-data'

/*
 * The studio's Instagram reels, as muted loops that play only while on screen.
 * On wide screens they start as a fanned hand of cards and deal out into a row.
 */
const INSTAGRAM = socialLinks.find((s) => s.name === 'Instagram')?.href ?? 'https://www.instagram.com/invenexsolutions/'

export function Reels() {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          const v = e.target.querySelector('video')
          if (!v) return
          if (e.isIntersecting) v.play().catch(() => {})
          else v.pause()
        }),
      { threshold: 0.4 },
    )
    ref.current!.querySelectorAll('.reel').forEach((r) => io.observe(r))
    return () => io.disconnect()
  }, [])

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add({ motion: '(prefers-reduced-motion: no-preference)', wide: '(min-width:901px)' }, (ctx) => {
        const { motion, wide } = ctx.conditions as { motion: boolean; wide: boolean }
        if (!motion) return
        if (wide) {
          const rs = gsap.utils.toArray<HTMLElement>('.reel')
          const mid = (rs.length - 1) / 2
          gsap.fromTo(
            rs,
            { x: (i, el: HTMLElement) => (mid - i) * (el.offsetWidth + 16) * 0.78, y: (i) => Math.abs(i - mid) * 26, rotation: (i) => (i - mid) * 7, transformOrigin: '50% 120%' },
            { x: 0, y: 0, rotation: 0, ease: 'none', scrollTrigger: { trigger: '#fan', start: 'top 92%', end: 'center 50%', scrub: 0.8 } },
          )
        } else gsap.from('.reel', { y: 50, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: '#fan', start: 'top 90%', once: true } })
      })
      return () => mm.revert()
    },
    { scope: ref },
  )

  return (
    <section ref={ref} className="blk" id="reels" aria-labelledby="r-t" style={{ paddingTop: 0 }}>
      <div className="wrap ph">
        <div>
          <p className="eyebrow">Follow along</p>
          <h2 className="disp" id="r-t">
            Short films from the studio.
          </h2>
        </div>
        <a className="btn btn-ink" href={INSTAGRAM} target="_blank" rel="noopener noreferrer">
          Follow on Instagram
        </a>
      </div>
      <div className="fan" id="fan">
        {REELS.map((r) => (
          <a className="reel" key={r.id} href={`https://www.instagram.com/reel/${r.id}/`} target="_blank" rel="noopener noreferrer" aria-label={`${r.title}, watch on Instagram`}>
            <video muted loop playsInline preload="none" poster={`/home/reels/${r.id}.jpg`} aria-hidden="true">
              <source src={`/home/reels/${r.id}.mp4`} type="video/mp4" />
            </video>
            <span className="pl">
              <svg viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">
                <path d="M3 1.8v8.4L10 6z" />
              </svg>
            </span>
            <span className="rt">{r.title}</span>
          </a>
        ))}
      </div>
    </section>
  )
}
