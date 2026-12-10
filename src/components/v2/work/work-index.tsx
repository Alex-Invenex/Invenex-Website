'use client'

import Image from 'next/image'
import { useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { SmartLink } from '../smart-link'
import { ArrowIcon } from '../icons'
import { TYPE_FILTER, WORK_CASES, heroShot, type WorkCase, type WorkType } from '@/lib/v2/work-data'

type Filter = 'all' | WorkType
const TYPES: [Filter, string][] = [['all', 'All'], ...(Object.entries(TYPE_FILTER) as [WorkType, string][])]
const count = (t: Filter) => (t === 'all' ? WORK_CASES.length : WORK_CASES.filter((c) => c.type === t).length)

/*
 * The /portfolio index: head, filter chips and the project grid. Every fifth
 * project of the shown list takes a full-width colour panel, the rest are cards.
 */
function Panel({ c, priority, shown }: { c: WorkCase; priority: boolean; shown: boolean }) {
  const style = { '--pb': c.bg, '--pf': c.dark ? '#FFFFFF' : '#0E0E0E' } as CSSProperties
  return (
    <article className={'pan rv' + (c.feat ? '' : ' side') + (shown ? ' in' : '')} data-type={c.type} style={style}>
      <div className="tx">
        <div>
          <small>{c.what}</small>
          <h3>{c.name}</h3>
        </div>
        <div>
          <p>{c.excerpt}</p>
          <span className="more">
            See the project <ArrowIcon />
          </span>
        </div>
      </div>
      <div className="vis">
        <div className="dr">
          <Image
            src={heroShot(c)}
            alt={`${c.name} on a device in a studio shot`}
            fill
            sizes="(max-width: 900px) 100vw, 1200px"
            priority={priority}
          />
        </div>
      </div>
      <SmartLink href={`/portfolio/${c.slug}`} aria-label={`${c.name}: see the project`}>{null}</SmartLink>
    </article>
  )
}

function Card({ c, shown, right }: { c: WorkCase; shown: boolean; right: boolean }) {
  return (
    <article className={'wc rv' + (right ? ' r' : '') + (shown ? ' in' : '')} data-type={c.type} style={{ '--pb': c.bg } as CSSProperties}>
      <div className="pic">
        <div className="dr">
          <Image src={`/home/work/${c.key}.jpg`} alt={`${c.name} on a device in a studio shot`} width={1600} height={1000} sizes="(max-width: 900px) 100vw, 50vw" />
        </div>
      </div>
      <div className="body">
        <div>
          <small>{c.what}</small>
          <h3>{c.name}</h3>
        </div>
        <span className="go" aria-hidden="true">
          <ArrowIcon />
        </span>
      </div>
      <SmartLink href={`/portfolio/${c.slug}`} aria-label={`${c.name}: see the project`}>{null}</SmartLink>
    </article>
  )
}

/*
 * Scroll-linked motion for the grid (brief: docs/superpowers/specs/2026-12-10-work-scroll-motion.md).
 * Photo settle: each studio shot comes in zoomed and low, and settles to its framing mid-screen.
 * Panels grow: a colour panel starts smaller and grows to full width as it comes up.
 * Colour wash: the white page warms into a panel's client colour while it holds the middle.
 * Column lag: on two columns, the right column trails the left while scrolling, and lines up at rest.
 * All of it is off under reduced motion; phones get smaller movement. Rebuilt when the filter changes.
 */
function useWorkScroll(grid: React.RefObject<HTMLDivElement | null>, type: Filter) {
  useGSAP(
    () => {
      const g = grid.current
      if (!g) return
      gsap.registerPlugin(ScrollTrigger)
      const ground = g.closest<HTMLElement>('.v2-work')
      const mm = gsap.matchMedia()
      mm.add({ wide: '(min-width: 901px)', motion: '(prefers-reduced-motion: no-preference)' }, (ctx) => {
        const { wide, motion } = ctx.conditions as { wide: boolean; motion: boolean }
        if (!motion) return

        // Photo settle: the shot comes in zoomed and low, sits at its exact framing when the card is
        // mid-screen, then lifts a little as it leaves. The zoom always covers the shift (y <= (scale-1)/2),
        // so no edge ever shows and the devices are never cropped at rest.
        const [zIn, yIn, zOut, yOut] = wide ? [1.22, 10, 1.1, -5] : [1.12, 6, 1.06, -3]
        g.querySelectorAll<HTMLElement>('.dr').forEach((d) => {
          gsap
            .timeline({ scrollTrigger: { trigger: d.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } })
            .fromTo(d, { scale: zIn, yPercent: yIn }, { scale: 1, yPercent: 0, ease: 'none', duration: 1 })
            .to(d, { scale: zOut, yPercent: yOut, ease: 'none', duration: 1 })
        })

        const grow = wide ? 0.8 : 0.9
        g.querySelectorAll<HTMLElement>('.pan').forEach((p, i) => {
          // The first panel is on screen at load and stays as it is; the rest grow from smaller to
          // full width as they arrive. Scale, not a clip, so the panel's words are never cut off.
          // Only `scale` is tweened, so the .rv reveal (y, opacity) on the same element is untouched.
          if (i > 0)
            gsap.fromTo(
              p,
              { scale: grow, transformOrigin: '50% 0%' },
              { scale: 1, ease: 'none', scrollTrigger: { trigger: p, start: 'top bottom', end: 'top 35%', scrub: true } },
            )
          // clamp: a panel already past its start at load still leaves the page white at the top
          const bg = p.style.getPropertyValue('--pb')
          if (ground && bg)
            gsap
              .timeline({ scrollTrigger: { trigger: p, start: 'clamp(top 75%)', end: 'bottom 25%', scrub: true } })
              .fromTo(ground, { backgroundColor: '#ffffff' }, { backgroundColor: gsap.utils.interpolate('#ffffff', bg, 0.45), ease: 'none', duration: 1 })
              .to(ground, { backgroundColor: '#ffffff', ease: 'none', duration: 1 }, 2)
        })

        if (!wide) return
        let rest: gsap.core.Tween | undefined
        const lag = (v: number) => gsap.to(g, { '--lag': v + 'px', duration: 0.6, ease: 'power3.out', overwrite: true })
        ScrollTrigger.create({
          trigger: g,
          start: 'top bottom',
          end: 'bottom top',
          onUpdate: (self) => {
            lag(gsap.utils.clamp(-56, 56, self.getVelocity() / 32))
            rest?.kill()
            rest = gsap.delayedCall(0.15, () => lag(0))
          },
        })
        return () => {
          rest?.kill()
          gsap.killTweensOf(g)
          g.style.removeProperty('--lag')
        }
      })
      return () => mm.revert()
    },
    { dependencies: [type], revertOnUpdate: true },
  )
}

export function WorkIndex() {
  const [type, setType] = useState<Filter>('all')
  // after the first filter change, new items skip the scroll reveal and show at once
  const [touched, setTouched] = useState(false)
  const list = type === 'all' ? WORK_CASES : WORK_CASES.filter((c) => c.type === type)
  const grid = useRef<HTMLDivElement>(null)
  useWorkScroll(grid, type)

  const pick = (t: Filter) => {
    setType(t)
    setTouched(true)
    requestAnimationFrame(() => ScrollTrigger.refresh())
  }

  return (
    <>
      <section className="whead" aria-labelledby="w-h">
        <div className="wrap">
          <div className="ph">
            <div>
              <p className="eyebrow">Our work</p>
              <h1 className="disp" id="w-h">
                Work we designed and built.
              </h1>
            </div>
            <p className="lede">Sixteen websites, online stores and apps for businesses in India and the UAE, made by our team in Kochi. Open any of them to see what we built.</p>
          </div>
        </div>
      </section>
      <section aria-label="Projects">
        <div className="wrap">
          <div className="filters">
            <div className="chips" role="group" aria-label="Show projects">
              {TYPES.map(([t, label]) => (
                <button key={t} type="button" aria-pressed={type === t} onClick={() => pick(t)}>
                  {label} <span>{count(t)}</span>
                </button>
              ))}
            </div>
            <p className="count" aria-live="polite">
              {list.length} project{list.length === 1 ? '' : 's'}
            </p>
          </div>
          <div className="wgrid" ref={grid}>
            {list.map((c, i) =>
              i % 5 === 0 ? (
                <Panel key={c.key} c={c} priority={i === 0} shown={touched} />
              ) : (
                <Card key={c.key} c={c} shown={touched} right={i % 5 === 2 || i % 5 === 4} />
              ),
            )}
          </div>
        </div>
      </section>
    </>
  )
}
