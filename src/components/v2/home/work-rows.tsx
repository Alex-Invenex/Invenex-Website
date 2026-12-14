'use client'

import Image from 'next/image'
import { SmartLink } from '../smart-link'
import { useRef } from 'react'
import { gsap } from 'gsap'
import { useGSAP } from '@gsap/react'
import { WORK, type WorkItem } from '@/lib/v2/home-data'
import { getLenis } from '@/lib/v2/scroll'
import { caseByKey } from '@/lib/v2/work-data'
import { ArrowIcon } from '../icons'

/*
 * Two moving rows of project cards. They run on their own, speed up with your
 * scroll, turn with its direction and lean into it; they stop under the pointer.
 * Without motion they are a CSS marquee, and under reduced motion they stand still.
 */
function Card({ w, hidden }: { w: WorkItem; hidden?: boolean }) {
  return (
    <SmartLink className="c" href={`/portfolio/${caseByKey(w.key).slug}`} aria-hidden={hidden || undefined} tabIndex={hidden ? -1 : undefined}>
      <div className="im">
        <Image src={`/home/work/${w.key}-s.jpg`} alt={hidden ? '' : `${w.name} website shown on a device`} width={800} height={500} sizes="(max-width: 900px) 300px, 30vw" />
      </div>
      <div className="cp">
        <b>{w.name}</b>
        <span>{w.label}</span>
      </div>
    </SmartLink>
  )
}

function Row({ items, rev }: { items: WorkItem[]; rev?: boolean }) {
  return (
    <div className={'row' + (rev ? ' rev' : '')}>
      <div className="tr">
        {items.map((w) => (
          <Card w={w} key={w.key} />
        ))}
        {/* the second copy makes the loop seamless; hidden from assistive tech and the tab order */}
        {items.map((w) => (
          <Card w={w} key={w.key + '-2'} hidden />
        ))}
      </div>
    </div>
  )
}

export function WorkRows() {
  const ref = useRef<HTMLElement>(null)
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const offs: (() => void)[] = []
        const rows = gsap.utils.toArray<HTMLElement>('.row').map((r, i) => {
          const el = r.firstElementChild as HTMLElement
          // a row holds still under the pointer and while a card in it has keyboard
          // focus, so nothing being read or tabbed to slides away (WCAG 2.2.2)
          const o = { el, x: 0, dir: i ? 1 : -1, hover: false, focus: false, sx: gsap.quickSetter(el, 'x', 'px'), sk: gsap.quickSetter(el, 'skewX', 'deg') }
          const ls: [string, (e: Event) => void][] = [
            ['pointerenter', () => (o.hover = true)],
            ['pointerleave', () => (o.hover = false)],
            ['focusin', () => (o.focus = true)],
            ['focusout', (e) => (o.focus = r.contains((e as FocusEvent).relatedTarget as Node | null))],
          ]
          ls.forEach(([ev, fn]) => r.addEventListener(ev, fn))
          offs.push(() => ls.forEach(([ev, fn]) => r.removeEventListener(ev, fn)))
          return o
        })
        let vel = 0
        let sign = 1
        const tick = (_t: number, dt: number) => {
          const v = getLenis()?.velocity ?? 0
          if (Math.abs(v) > 0.5) sign = v > 0 ? 1 : -1
          vel += (v - vel) * 0.08
          rows.forEach((r) => {
            const per = (r.el.scrollWidth + 18) / 2
            const sp = (r.hover || r.focus ? 0 : 46) * (1 + Math.min(7, Math.abs(vel) * 0.3))
            r.x = gsap.utils.wrap(-per, 0, r.x + ((sp * dt) / 1000) * r.dir * sign)
            r.sx(r.x)
            r.sk(gsap.utils.clamp(-5, 5, -vel * 0.12) * r.dir * -1)
          })
        }
        gsap.ticker.add(tick)
        return () => {
          gsap.ticker.remove(tick)
          offs.forEach((f) => f())
        }
      })
      return () => mm.revert()
    },
    { scope: ref },
  )
  return (
    <section ref={ref} className="blk" id="work" aria-labelledby="w-t">
      <div className="wrap ph">
        <div>
          <p className="eyebrow">Selected work</p>
          <h2 className="disp" id="w-t">
            More work for teams in India and the UAE.
          </h2>
        </div>
        <SmartLink className="btn btn-line" href="/portfolio">
          See all {WORK.length} projects <ArrowIcon />
        </SmartLink>
      </div>
      <div className="rows">
        <Row items={WORK.slice(0, 8)} />
        <Row items={WORK.slice(8)} rev />
      </div>
    </section>
  )
}
