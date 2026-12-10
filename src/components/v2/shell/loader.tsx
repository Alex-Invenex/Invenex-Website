'use client'

import Image from 'next/image'
import { useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { HERO_SETS, workByKey } from '@/lib/v2/home-data'
import { finish, getHero, getState, isQuickVisit, markReady } from '@/lib/v2/loader-bus'
import { startScroll, stopScroll } from '@/lib/v2/scroll'

/*
 * The loader is a small copy of the hero frame. While the page loads it flicks
 * through the hero clients' colours, naming each, with the real load progress.
 * When loading finishes, on the homepage the mark flies into the nav logo and
 * the tile grows into the hero frame; elsewhere the tile opens to the whole
 * screen in white and the loader fades. A repeat load in the same tab plays a
 * shorter version; reduced motion, or a page reloaded part-way down, just fades.
 */

// the mark's layout box (CSS); placement and size are transforms on top of it
const MARK_W = 88
const MARK_H = 46
const FLICK_MS = 320
const MIN_SHOW_MS = 1500
const FALLBACK_MS = 6000

export function Loader() {
  const pre = useRef<HTMLDivElement>(null)
  const tile = useRef<HTMLDivElement>(null)
  const mark = useRef<HTMLDivElement>(null)
  const label = useRef<HTMLParagraphElement>(null)
  const nameEl = useRef<HTMLSpanElement>(null)
  const pctEl = useRef<HTMLSpanElement>(null)
  const [done, setDone] = useState(false)

  useLayoutEffect(() => {
    const el = { pre: pre.current!, tile: tile.current!, mark: mark.current!, label: label.current!, name: nameEl.current!, pct: pctEl.current! }
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const quick = isQuickVisit()
    const t0 = performance.now()
    let shown = 0 // displayed progress, eased toward the real value
    let going = false
    let last = t0
    let readyAt = 0
    let raf = 0
    let tl: gsap.core.Timeline | null = null

    stopScroll()
    if (quick) el.label.style.opacity = '0'

    const paint = (i: number) => {
      const s = HERO_SETS[i]
      el.tile.style.background = s.bg
      el.mark.classList.toggle('dk', s.dark)
      el.name.textContent = workByKey(s.key).name
    }

    // The tile is a full-screen layer cut down with clip-path, and the mark and
    // label move by transform: neither counts as layout shift (CLS), so the
    // loader can re-measure and grow without costing the page's vitals.
    const clip = (x: number, y: number, w: number, h: number, r: number, W = window.innerWidth, H = window.innerHeight) =>
      `inset(${y}px ${W - x - w}px ${H - y - h}px ${x}px round ${r}px)`

    // size the tile like the hero frame (or the screen, on pages without a hero), centred
    const place = () => {
      const W = window.innerWidth
      const H = window.innerHeight
      const fr = getHero()?.frame()
      const ratio = fr && fr.width > 0 ? fr.height / fr.width : H / W
      const w = W < 760 ? W * 0.46 : Math.min(240, Math.max(170, W * 0.16))
      const h = w * ratio
      const x = (W - w) / 2
      const y = (H - h) / 2 - 16
      el.tile.style.clipPath = clip(x, y, w, h, 16, W, H)
      const mw = Math.round(w * 0.3)
      const mh = (mw * MARK_H) / MARK_W
      gsap.set(el.mark, { x: (W - mw) / 2, y: y + (h - mh) / 2, scale: mw / MARK_W })
      // the label's width depends only on the screen width, so it is set before first paint
      el.label.style.width = w + 'px'
      gsap.set(el.label, { x, y: y + h + 16 })
    }
    place()
    paint(0)
    const onResize = () => !going && place()
    window.addEventListener('resize', onResize)

    let ci = 0
    const flick = reduce || quick ? 0 : window.setInterval(() => !getState().ready && paint((ci = (ci + 1) % HERO_SETS.length)), FLICK_MS)

    // the progress readout creeps on its own for the first seconds, then follows the real load
    const tick = () => {
      if (going) return
      raf = requestAnimationFrame(tick)
      const now = performance.now()
      const elapsed = now - t0
      const target = Math.max(getState().progress, Math.min(0.35, elapsed / 5000))
      // time-based easing, so a slow frame rate cannot hold the loader up
      shown += (target - shown) * (1 - Math.exp(-(now - last) / 180))
      last = now
      if (getState().ready && !readyAt) readyAt = now
      el.pct.textContent = Math.round(shown * 100) + '%'
      // re-measure once the hero has registered, so the tile matches its frame
      if (elapsed < 300) place()
      if (readyAt && (quick || elapsed > MIN_SHOW_MS) && (quick || shown > 0.97 || now - readyAt > 450)) go()
    }

    const end = () => {
      setDone(true)
      startScroll()
      finish()
    }

    const go = () => {
      if (going) return
      going = true
      window.clearInterval(flick)
      paint(0)
      el.pct.textContent = '100%'
      const hero = getHero()
      const k = quick ? 0.7 : 1

      if (reduce || window.scrollY > 40) {
        hero?.playIntro()
        tl = gsap.timeline({ onComplete: end }).to(el.pre, { autoAlpha: 0, duration: 0.45 })
        return
      }

      tl = gsap.timeline({ onComplete: end })
      tl.to(el.label, { y: '+=12', autoAlpha: 0, duration: 0.35 * k, ease: 'power2.in' }, 0)

      const navLogo = hero?.navLogo()
      if (hero && navLogo) {
        // homepage: the tile becomes the hero frame and the mark lands in the nav
        const fr = hero.frame()
        const img = navLogo.querySelector('img.lk') ?? navLogo
        const nr = img.getBoundingClientRect()
        gsap.set(navLogo, { autoAlpha: 0 })
        tl.to(el.mark, { x: nr.left, y: nr.top, scale: nr.width / MARK_W, duration: 1.15 * k, ease: 'expo.inOut' }, 0.12 * k)
          .to(el.tile, { clipPath: clip(fr.left, fr.top, fr.width, fr.height, 28), duration: 1.15 * k, ease: 'expo.inOut' }, 0.12 * k)
          .add(() => hero.playIntro(), 0.82 * k)
          .add(() => {
            gsap.set(navLogo, { autoAlpha: 1 })
            gsap.from(navLogo, { scale: 0.6, duration: 0.7, ease: 'back.out(2)' })
            el.mark.style.visibility = 'hidden'
          }, 1.27 * k)
          .to(el.pre, { autoAlpha: 0, duration: 0.45 * k, ease: 'power1.out' }, 1.2 * k)
      } else {
        // any other page: the tile opens to the whole screen in white, then the loader fades
        hero?.playIntro()
        tl.to(el.mark, { autoAlpha: 0, duration: 0.4 * k }, 0.12 * k)
          .to(el.tile, { clipPath: clip(0, 0, window.innerWidth, window.innerHeight, 0), background: '#FFFFFF', duration: 0.9 * k, ease: 'expo.inOut' }, 0.12 * k)
          .to(el.pre, { autoAlpha: 0, duration: 0.45 * k, ease: 'power1.out' }, 0.9 * k)
      }
    }

    // pages without a hero are usable once hydrated; the hero marks itself ready when its textures load
    const noHero = window.setTimeout(() => !getHero() && markReady(), 50)
    const fallback = window.setTimeout(markReady, FALLBACK_MS)
    raf = requestAnimationFrame(tick)

    return () => {
      going = true
      cancelAnimationFrame(raf)
      window.clearInterval(flick)
      window.clearTimeout(fallback)
      window.removeEventListener('resize', onResize)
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
        <div ref={tile} className="tile" />
        <div ref={mark} className="pm">
          <Image className="k" src="/home/brand/logo-ink.png" alt="" fill sizes="80px" priority />
          <Image className="w" src="/home/brand/logo-white.png" alt="" fill sizes="80px" priority />
        </div>
        <p ref={label} className="pl">
          <span ref={nameEl}>GrabToGo</span>
          <span ref={pctEl}>0%</span>
        </p>
      </div>
    </div>
  )
}
