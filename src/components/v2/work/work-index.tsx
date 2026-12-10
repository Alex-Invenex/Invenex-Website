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
 * Photo drift: each studio shot moves a little slower than its frame.
 * Panels open: a colour panel starts inset and opens to full width as it comes up.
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

        const drift = wide ? 5 : 3
        g.querySelectorAll<HTMLElement>('.dr').forEach((d) => {
          gsap.fromTo(
            d,
            { yPercent: -drift },
            { yPercent: drift, ease: 'none', scrollTrigger: { trigger: d.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } },
          )
        })

        const inset = wide ? 64 : 14
        g.querySelectorAll<HTMLElement>('.pan').forEach((p, i) => {
          // The first panel is on screen at load and stays as it is; the rest open as they arrive.
          // .op builds the clip from --ct/--cx/--cr (tweening clip-path itself breaks: the browser
          // shortens equal sides). It ends 6px outside the box so focus rings are never clipped.
          if (i > 0) {
            p.classList.add('op')
            gsap.fromTo(
              p,
              { '--ct': '0px', '--cx': inset + 'px', '--cr': '56px' },
              { '--ct': '-6px', '--cx': '-6px', '--cr': '38px', ease: 'none', scrollTrigger: { trigger: p, start: 'top bottom', end: 'top 45%', scrub: true } },
            )
          }
          // clamp: a panel already past its start at load still leaves the page white at the top
          const bg = p.style.getPropertyValue('--pb')
          if (ground && bg)
            gsap
              .timeline({ scrollTrigger: { trigger: p, start: 'clamp(top 75%)', end: 'bottom 25%', scrub: true } })
              .fromTo(ground, { backgroundColor: '#ffffff' }, { backgroundColor: gsap.utils.interpolate('#ffffff', bg, 0.2), ease: 'none', duration: 1 })
              .to(ground, { backgroundColor: '#ffffff', ease: 'none', duration: 1 }, 2)
        })

        const pans = g.querySelectorAll<HTMLElement>('.pan')
        const unclip = () => pans.forEach((p) => p.classList.remove('op'))
        if (!wide) return unclip
        let rest: gsap.core.Tween | undefined
        const lag = (v: number) => gsap.to(g, { '--lag': v + 'px', duration: 0.6, ease: 'power3.out', overwrite: true })
        ScrollTrigger.create({
          trigger: g,
          start: 'top bottom',
          end: 'bottom top',
          onUpdate: (self) => {
            lag(gsap.utils.clamp(-30, 30, self.getVelocity() / 70))
            rest?.kill()
            rest = gsap.delayedCall(0.15, () => lag(0))
          },
        })
        return () => {
          unclip()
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
