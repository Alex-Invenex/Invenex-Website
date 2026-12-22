'use client'

import { useRef } from 'react'
import { gsap } from 'gsap'
import { useGSAP } from '@gsap/react'
import { CLIENT_LOGOS, workByKey } from '@/lib/v2/home-data'

/*
 * The client slider: twelve logos in one ink, drifting past on their own. It can
 * be dragged, and holds still under the pointer or keyboard focus (WCAG 2.2.2).
 * With reduced motion, or without script, it is a plain row you scroll sideways.
 */
const SPEED = 42 // px per second

// logos of very different shapes look equal when they cover a similar area
const logoWidth = (w: number, h: number) => Math.round(Math.min(208, Math.sqrt((9200 * w) / h)))

function Logo({ i, copy }: { i: number; copy?: boolean }) {
  const { key, w, h } = CLIENT_LOGOS[i]
  const c = workByKey(key)
  return (
    <a href={c.url} target="_blank" rel="noopener noreferrer" draggable={false} aria-hidden={copy || undefined} tabIndex={copy ? -1 : undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/home/logos/${key}.png`} alt="" width={w} height={h} style={{ width: logoWidth(w, h) }} draggable={false} decoding="async" />
      <small>
        <span className="sr-only">{c.name}, </span>
        {c.label}
      </small>
    </a>
  )
}

export function ClientWall() {
  const ref = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const row = ref.current!.querySelector<HTMLElement>('#names')!
        const track = row.firstElementChild as HTMLElement
        const setX = gsap.quickSetter(track, 'x', 'px')
        let x = 0
        let hover = false
        let focus = false
        let drag: { id: number; from: number; x: number; moved: boolean } | null = null
        let fling = 0
        let last = 0
        let per = 1
        const measure = () => (per = track.scrollWidth / 2)
        measure()
        const ro = new ResizeObserver(measure)
        ro.observe(track)

        const tick = (_t: number, dt: number) => {
          if (drag) return
          const auto = hover || focus ? 0 : -SPEED
          fling *= Math.pow(0.94, dt / 16.7)
          x = gsap.utils.wrap(-per, 0, x + ((auto + fling) * dt) / 1000)
          setX(x)
        }
        gsap.ticker.add(tick)

        const down = (e: PointerEvent) => {
          if (e.button) return
          drag = { id: e.pointerId, from: e.clientX, x, moved: false }
          last = e.clientX
          fling = 0
        }
        const move = (e: PointerEvent) => {
          if (!drag || drag.id !== e.pointerId) return
          const d = e.clientX - drag.from
          if (!drag.moved && Math.abs(d) > 6) {
            drag.moved = true
            row.setPointerCapture(e.pointerId)
          }
          if (!drag.moved) return
          fling = (e.clientX - last) * 45
          last = e.clientX
          x = gsap.utils.wrap(-per, 0, drag.x + d)
          setX(x)
        }
        let dragged = false
        const up = () => {
          dragged = !!drag?.moved
          drag = null
        }
        // letting go of a drag must not open the site under the pointer
        const click = (e: MouseEvent) => {
          if (dragged) e.preventDefault()
          dragged = false
        }
        const enter = (e: PointerEvent) => (hover = e.pointerType === 'mouse')
        const leave = () => (hover = false)
        // bring a logo reached by keyboard into view
        const focusin = (e: FocusEvent) => {
          const a = e.target as HTMLElement
          if (!a.matches(':focus-visible')) return
          focus = true
          fling = 0
          x = gsap.utils.wrap(-per, 0, Math.min(0, 40 - a.offsetLeft))
          setX(x)
        }
        const focusout = () => (focus = false)
        row.addEventListener('pointerdown', down)
        row.addEventListener('pointermove', move)
        row.addEventListener('pointerup', up)
        row.addEventListener('pointercancel', up)
        row.addEventListener('click', click)
        row.addEventListener('pointerenter', enter)
        row.addEventListener('pointerleave', leave)
        row.addEventListener('focusin', focusin)
        row.addEventListener('focusout', focusout)
        return () => {
          gsap.ticker.remove(tick)
          ro.disconnect()
          row.removeEventListener('pointerdown', down)
          row.removeEventListener('pointermove', move)
          row.removeEventListener('pointerup', up)
          row.removeEventListener('pointercancel', up)
          row.removeEventListener('click', click)
          row.removeEventListener('pointerenter', enter)
          row.removeEventListener('pointerleave', leave)
          row.removeEventListener('focusin', focusin)
          row.removeEventListener('focusout', focusout)
        }
      })
      return () => mm.revert()
    },
    { scope: ref },
  )

  return (
    <section ref={ref} className="clients" aria-labelledby="cl-t">
      <div className="wrap top rv">
        <h2 id="cl-t">Businesses we have designed and built for</h2>
        <span>India · United Arab Emirates</span>
      </div>
      <div className="logos" id="names">
        <div className="ltr">
          {CLIENT_LOGOS.map((l, i) => (
            <Logo i={i} key={l.key} />
          ))}
          {/* the second copy makes the loop seamless; hidden from assistive tech and the tab order */}
          {CLIENT_LOGOS.map((l, i) => (
            <Logo i={i} key={l.key + '-2'} copy />
          ))}
        </div>
      </div>
    </section>
  )
}
