'use client'

import Image from 'next/image'
import { useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'
import { SmartLink } from '../smart-link'
import { ArrowIcon } from '../icons'
import { TYPE_FILTER, WORK_CASES, type WorkCase, type WorkType } from '@/lib/v2/work-data'

/*
 * The /portfolio index, after two references the owner picked (Dec 2026):
 *   head   Lusion: "Work" across the full width with the project count beside it
 *   reel   Exo Ape: four featured projects, each filling the screen in its client colour;
 *          each one slides up over the last (CSS sticky, no scroll-jacking)
 *   cards  Lusion: the other twelve as big rounded cards, with the type filters
 */

const REEL_KEYS = ['belljem', 'lamirage', 'aarentacar', 'qbyrayeesa']
const REEL = REEL_KEYS.map((k) => WORK_CASES.find((c) => c.key === k)!)
const REST = WORK_CASES.filter((c) => !REEL_KEYS.includes(c.key))

type Filter = 'all' | WorkType
const TYPES: [Filter, string][] = [['all', 'All'], ...(Object.entries(TYPE_FILTER) as [WorkType, string][])]
const count = (t: Filter) => (t === 'all' ? REST.length : REST.filter((c) => c.type === t).length)
const two = (n: number) => String(n).padStart(2, '0')

function Slide({ c, i }: { c: WorkCase; i: number }) {
  const style = { '--pb': c.bg, '--pf': c.dark ? '#FFFFFF' : '#0E0E0E' } as CSSProperties
  return (
    <article className={'sl' + (c.dark ? ' dk' : '')} style={style} aria-labelledby={`sl-${c.key}`}>
      <div className="sl-in">
        <div className="sl-bg">
          <Image src={`/home/stage/${c.key}.jpg`} alt={`${c.name} on a device in a studio shot`} fill sizes="100vw" priority={i === 0} />
        </div>
        {/* phones: the whole 16:10 card shot under the words, instead of a crop of the wide stage */}
        <div className="sl-m">
          <Image src={`/home/work/${c.key}.jpg`} alt={`${c.name} on a device in a studio shot`} width={1600} height={1000} sizes="100vw" />
        </div>
        <div className="sl-dim" aria-hidden="true" />
        <div className="sl-tx">
          <small>{c.what}</small>
          <h2 id={`sl-${c.key}`}>{c.name}</h2>
          <p>{c.excerpt}</p>
          <span className="sl-go">
            See the project <ArrowIcon />
          </span>
        </div>
        <a className="sl-all" href="#all">
          All projects
        </a>
        <span className="sl-n" aria-hidden="true">
          {two(i + 1)} / {two(REEL.length)}
        </span>
        <span className="sl-view" aria-hidden="true">
          View
        </span>
        <SmartLink className="sl-link" href={`/portfolio/${c.slug}`} aria-label={`${c.name}: see the project`}>
          {null}
        </SmartLink>
      </div>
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
          <h3>{c.name}</h3>
          <small>{c.what}</small>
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
 * Motion. Head: the letters of "Work" rise once, then the word eases smaller and up as you scroll.
 * Reel: each shot settles from a slow zoom as its slide comes up; the slide it covers sinks back and
 * dims; a slide's name rises letter by letter when it arrives; a "View" disc follows the pointer.
 * Cards: each studio shot settles as its card crosses the screen; the right column trails the left
 * while scrolling and lines up at rest. Off under reduced motion; phones get the lighter set.
 */
function useWorkMotion(root: React.RefObject<HTMLDivElement | null>, type: Filter) {
  // head + reel: built once
  useGSAP(
    () => {
      const el = root.current
      if (!el) return
      gsap.registerPlugin(ScrollTrigger, SplitText)
      const q = gsap.utils.selector(el)
      const mm = gsap.matchMedia()
      mm.add({ wide: '(min-width: 901px)', motion: '(prefers-reduced-motion: no-preference)', fine: '(hover: hover) and (pointer: fine)' }, (ctx) => {
        const { wide, motion, fine } = ctx.conditions as { wide: boolean; motion: boolean; fine: boolean }
        if (!motion) return

        const big = q('.wk-big')[0]
        SplitText.create(big, {
          type: 'chars',
          mask: 'chars',
          onSplit: (sp) => gsap.from(sp.chars, { yPercent: 110, duration: 1.4, ease: 'expo.out', stagger: 0.06, delay: 0.15 }),
        })
        gsap.from(q('.wk-n, .wk-lede'), { y: 24, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.1, delay: 0.5 })
        gsap.to(big, {
          scale: wide ? 0.82 : 0.9,
          yPercent: -12,
          transformOrigin: '0% 0%',
          ease: 'none',
          scrollTrigger: { trigger: q('.wk-head')[0], start: 'top top', end: 'bottom top', scrub: true },
        })

        const slides = q('.sl')
        slides.forEach((s, i) => {
          const bg = s.querySelector('.sl-bg')
          gsap.fromTo(bg, { scale: wide ? 1.16 : 1.08 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: s, start: 'top bottom', end: 'top top', scrub: true } })
          const h = s.querySelector('h2')
          if (h)
            SplitText.create(h, {
              type: 'words,chars',
              mask: 'words',
              onSplit: (sp) => {
                sp.masks.forEach((m) => Object.assign((m as HTMLElement).style, { paddingBottom: '0.14em', marginBottom: '-0.14em' }))
                return gsap.from(sp.chars, { yPercent: 120, duration: 1.2, ease: 'expo.out', stagger: 0.025, scrollTrigger: { trigger: s, start: 'top 55%', once: true } })
              },
            })
          gsap.from(s.querySelectorAll('.sl-tx small, .sl-tx p, .sl-go'), {
            y: 26,
            opacity: 0,
            duration: 1,
            ease: 'expo.out',
            stagger: 0.08,
            delay: 0.2,
            scrollTrigger: { trigger: s, start: 'top 55%', once: true },
          })
          // the slide underneath sinks back and dims while the next one covers it
          const next = slides[i + 1]
          if (next)
            gsap
              .timeline({ scrollTrigger: { trigger: next, start: 'top bottom', end: 'top top', scrub: true } })
              .to(s.querySelector('.sl-in'), { scale: wide ? 0.9 : 0.94, ease: 'none' }, 0)
              .to(s.querySelector('.sl-dim'), { opacity: 0.55, ease: 'none' }, 0)

          if (!fine) return
          const disc = s.querySelector<HTMLElement>('.sl-view')!
          const inner = s.querySelector<HTMLElement>('.sl-in')!
          const x = gsap.quickTo(disc, 'x', { duration: 0.5, ease: 'power3.out' })
          const y = gsap.quickTo(disc, 'y', { duration: 0.5, ease: 'power3.out' })
          const move = (e: PointerEvent) => {
            const r = inner.getBoundingClientRect()
            x(e.clientX - r.left)
            y(e.clientY - r.top)
          }
          const on = () => gsap.to(disc, { scale: 1, duration: 0.45, ease: 'expo.out' })
          const off = () => gsap.to(disc, { scale: 0, duration: 0.3, ease: 'power2.in' })
          inner.addEventListener('pointermove', move)
          inner.addEventListener('pointerenter', on)
          inner.addEventListener('pointerleave', off)
          ctx.add(() => () => {
            inner.removeEventListener('pointermove', move)
            inner.removeEventListener('pointerenter', on)
            inner.removeEventListener('pointerleave', off)
          })
        })
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  // cards: rebuilt when the filter changes
  useGSAP(
    () => {
      const g = root.current?.querySelector<HTMLElement>('.wgrid')
      if (!g) return
      const mm = gsap.matchMedia()
      mm.add({ wide: '(min-width: 901px)', motion: '(prefers-reduced-motion: no-preference)' }, (ctx) => {
        const { wide, motion } = ctx.conditions as { wide: boolean; motion: boolean }
        if (!motion) return
        // the zoom always covers the shift (y <= (scale-1)/2), so no edge shows and the devices are never cropped at rest
        const [zIn, yIn, zOut, yOut] = wide ? [1.22, 10, 1.1, -5] : [1.12, 6, 1.06, -3]
        g.querySelectorAll<HTMLElement>('.dr').forEach((d) => {
          gsap
            .timeline({ scrollTrigger: { trigger: d.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } })
            .fromTo(d, { scale: zIn, yPercent: yIn }, { scale: 1, yPercent: 0, ease: 'none', duration: 1 })
            .to(d, { scale: zOut, yPercent: yOut, ease: 'none', duration: 1 })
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
    { scope: root, dependencies: [type], revertOnUpdate: true },
  )
}

export function WorkIndex() {
  const [type, setType] = useState<Filter>('all')
  // after the first filter change, new cards skip the scroll reveal and show at once
  const [touched, setTouched] = useState(false)
  const list = type === 'all' ? REST : REST.filter((c) => c.type === type)
  const root = useRef<HTMLDivElement>(null)
  useWorkMotion(root, type)

  const pick = (t: Filter) => {
    setType(t)
    setTouched(true)
    requestAnimationFrame(() => ScrollTrigger.refresh())
  }

  return (
    <div ref={root}>
      <section className="wk-head" aria-labelledby="w-h">
        <div className="wrap">
          <div className="wk-top">
            <h1 id="w-h" className="wk-big">
              Work
            </h1>
            <div className="wk-n" aria-hidden="true">
              <span>{WORK_CASES.length}</span>
              <ArrowIcon />
            </div>
          </div>
          <p className="wk-lede">Sixteen websites, online stores and apps for businesses in India and the UAE, made by our team in Kochi. Open any of them to see what we built.</p>
        </div>
      </section>

      <section className="wreel" aria-label="Featured projects">
        {REEL.map((c, i) => (
          <Slide key={c.key} c={c} i={i} />
        ))}
      </section>

      <section className="wk-more" id="all" aria-labelledby="all-h">
        <div className="wrap">
          <div className="wk-more-top">
            <h2 id="all-h">More projects</h2>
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
          </div>
          <div className="wgrid">
            {list.map((c, i) => (
              <Card key={c.key} c={c} shown={touched} right={i % 2 === 1} />
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
