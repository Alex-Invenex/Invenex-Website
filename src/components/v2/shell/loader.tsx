'use client'

import Image from 'next/image'
import { useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { HERO_SETS, workByKey } from '@/lib/v2/home-data'
import { finish, getHero, getState, isQuickVisit, markReady } from '@/lib/v2/loader-bus'
import { startScroll, stopScroll } from '@/lib/v2/scroll'

/*
 * The intro. A full-screen ink panel with the mark, a large counter that
 * follows the real load, and the hero clients' names ticking past. When the
 * page is ready the ink panel lifts off the top with two client-colour panels
 * close behind it, uncovering the page (on the homepage the last panel is the
 * first hero client's colour, so it hands straight over to the hero).
 * Everything moves by transform, so it stays smooth on phones and costs no
 * layout shift. A repeat load in the same tab skips to a quick lift; reduced
 * motion, or a page reloaded part-way down, just fades.
 */

const MIN_SHOW_MS = 1300
// never hold the page longer than this, ready or not (a repeat visit, less)
const FALLBACK_MS = 3500
const QUICK_FALLBACK_MS = 1500
const NAME_MS = 750

const NAMES = HERO_SETS.map((s) => workByKey(s.key).name)
// back to front: the panel that leaves last matches the hero's first client
const PANELS = [HERO_SETS[0].bg, HERO_SETS[1 % HERO_SETS.length].bg]

export function Loader() {
  const pre = useRef<HTMLDivElement>(null)
  const ink = useRef<HTMLDivElement>(null)
  const num = useRef<HTMLSpanElement>(null)
  const bar = useRef<HTMLElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const [done, setDone] = useState(false)

  useLayoutEffect(() => {
    const root = pre.current!
    const el = { ink: ink.current!, num: num.current!, bar: bar.current!, list: list.current! }
    const panels = [...root.querySelectorAll<HTMLElement>('.pv')]
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const quick = isQuickVisit()
    const t0 = performance.now()
    let shown = 0
    let last = t0
    let readyAt = 0
    let going = false
    let raf = 0
    let tl: gsap.core.Timeline | null = null

    stopScroll()
    if (quick) root.classList.add('q')

    // the client names roll up one line at a time while loading
    let ni = 0
    const rows = el.list.children.length
    const roll =
      reduce || quick
        ? 0
        : window.setInterval(() => {
            if (going) return
            ni = (ni + 1) % rows
            gsap.to(el.list, { yPercent: (-100 * ni) / rows, duration: 0.45, ease: 'expo.inOut' })
          }, NAME_MS)

    const tick = () => {
      if (going) return
      raf = requestAnimationFrame(tick)
      const now = performance.now()
      const elapsed = now - t0
      // creep on our own for the first seconds, then follow the real load
      const target = Math.max(getState().progress, Math.min(0.4, elapsed / 4000))
      shown += (target - shown) * (1 - Math.exp(-(now - last) / 160))
      last = now
      if (getState().ready && !readyAt) readyAt = now
      const pct = Math.min(100, Math.round(shown * 100))
      el.num.textContent = String(pct)
      el.bar.style.transform = `scaleX(${shown})`
      if (readyAt && (quick || elapsed > MIN_SHOW_MS) && (quick || shown > 0.98 || now - readyAt > 500)) go()
    }

    const end = () => {
      setDone(true)
      startScroll()
      finish()
    }

    const go = () => {
      if (going) return
      going = true
      window.clearInterval(roll)
      el.num.textContent = '100'
      el.bar.style.transform = 'scaleX(1)'
      const hero = getHero()

      if (reduce || window.scrollY > 40) {
        hero?.playIntro()
        tl = gsap.timeline({ onComplete: end }).to(root, { autoAlpha: 0, duration: 0.4 })
        return
      }

      const k = quick ? 0.75 : 1
      tl = gsap.timeline({ onComplete: end })
      if (!quick) tl.to(el.ink.querySelectorAll('.pr'), { yPercent: -40, autoAlpha: 0, duration: 0.45, ease: 'power2.in', stagger: 0.04 }, 0)
      const at = quick ? 0 : 0.25
      // ink first, then the colour panels, front to back
      tl.to([el.ink, ...panels.slice().reverse()], { yPercent: -100, duration: 1 * k, ease: 'expo.inOut', stagger: 0.09 * k }, at)
      tl.add(() => hero?.playIntro(), at + 0.55 * k)
    }

    // pages without a hero are usable once hydrated; the hero marks itself ready when its textures load
    const noHero = window.setTimeout(() => !getHero() && markReady(), 50)
    const fallback = window.setTimeout(markReady, quick ? QUICK_FALLBACK_MS : FALLBACK_MS)
    raf = requestAnimationFrame(tick)

    return () => {
      going = true
      cancelAnimationFrame(raf)
      window.clearInterval(roll)
      window.clearTimeout(fallback)
      window.clearTimeout(noHero)
      tl?.kill()
      startScroll()
    }
  }, [])

  return (
    <div className="v2">
      <noscript>
        <style>{'.v2 .pre{display:none}'}</style>
      </noscript>
      <div ref={pre} className={'pre' + (done ? ' done' : '')} id="pre" aria-hidden="true">
        {PANELS.map((c) => (
          <div className="pv" key={c} style={{ background: c }} />
        ))}
        <div ref={ink} className="pv ink">
          <div className="pr ptop">
            <Image src="/home/brand/logo-white.png" alt="" width={88} height={46} priority />
            <span>Software studio · Kochi &amp; Dubai</span>
          </div>
          <div className="pr pmid">
            <span className="pk">Built for</span>
            <span className="pw">
              <ul ref={list}>
                {NAMES.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
            </span>
          </div>
          <div className="pr pbot">
            <p className="pn">
              <span ref={num}>0</span>
              <small>%</small>
            </p>
          </div>
          <i ref={bar} className="pbar" />
        </div>
      </div>
    </div>
  )
}
