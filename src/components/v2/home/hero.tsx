'use client'

import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { TrustLine } from '../page/trust-line'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'
import { HERO_SETS, workByKey } from '@/lib/v2/home-data'
import { setClient, setHeroOnScreen } from '@/lib/v2/colour-set'
import { markReady, registerHero, reportProgress } from '@/lib/v2/loader-bus'
import { getLenis, onScroll } from '@/lib/v2/scroll'
import { SiteNav } from '../shell/site-nav'
import { OutIcon } from '../icons'

/*
 * The pinned hero. A tall section holds a sticky rounded frame; the 3D scene
 * (loaded on demand) turns the phones through the five clients as you scroll.
 * The loader grows into this frame and then calls playIntro.
 */

const N = HERO_SETS.length
const SAFETY_MS = 9000

export function Hero() {
  const pin = useRef<HTMLElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const segs = useRef<HTMLDivElement>(null)
  const intro = useRef<gsap.core.Timeline | null>(null)
  const shownRef = useRef(0)
  const goRef = useRef<(j: number) => void>(() => {})
  const [client, setShown] = useState(0)
  const [noGL, setNoGL] = useState(false)

  // the intro: headline lines rise out of their masks, copy and nav follow; held until the loader hands over
  useGSAP(
    () => {
      gsap.registerPlugin(ScrollTrigger, SplitText)
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const tl = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } })
      if (!reduce) {
        const h1 = SplitText.create('.copy h1', { type: 'lines', mask: 'lines' })
        tl.from(h1.lines, { yPercent: 112, duration: 1.5, stagger: 0.11 }, 0.15)
          .from('.copy p, .copy .cta .btn', { y: 26, opacity: 0, duration: 1.2, stagger: 0.08 }, 0.5)
          // explicit end value: the line rests at a set opacity, which a from() can misread
          .fromTo('.copy .trust', { y: 18, opacity: 0 }, { y: 0, opacity: 0.85, duration: 1.2, clearProps: 'opacity,transform' }, 0.75)
          .from('.nav .pill, .nav .nr', { y: -28, opacity: 0, duration: 1.1, stagger: 0.07 }, 0.3)
          .from('.foot', { y: 18, opacity: 0, duration: 1 }, 0.8)
          .from('#gl', { scale: 1.12, duration: 2.2, ease: 'power3.out' }, 0)
      }
      intro.current = tl
      let played = false
      const play = () => {
        if (played) return
        played = true
        tl.play(0)
      }
      registerHero({
        frame: () => frame.current!.getBoundingClientRect(),
        navLogo: () => frame.current!.querySelector<HTMLElement>('.nav .logo'),
        playIntro: play,
      })
      // never leave the headline hidden, whatever happens to the loader
      const safety = window.setTimeout(play, SAFETY_MS)

      // the hero settles back into the page as you leave it
      const mm = gsap.matchMedia()
      mm.add({ motion: '(prefers-reduced-motion: no-preference)', wide: '(min-width:901px)' }, (ctx) => {
        const { motion, wide } = ctx.conditions as { motion: boolean; wide: boolean }
        if (!motion) return
        gsap.to(frame.current, {
          scale: wide ? 0.93 : 0.96,
          borderRadius: 44,
          transformOrigin: '50% 100%',
          ease: 'none',
          scrollTrigger: { trigger: pin.current, start: 'bottom bottom', end: 'bottom top', scrub: true },
        })
        // explicit start values: .foot is also faded in by the intro, so a plain
        // .to() could record the intro's hidden state as its start and keep it hidden
        gsap.fromTo('.copy, .foot', { autoAlpha: 1 }, { autoAlpha: 0, ease: 'none', immediateRender: false, scrollTrigger: { trigger: pin.current, start: 'bottom bottom', end: 'bottom 45%', scrub: true } })
      })
      return () => {
        window.clearTimeout(safety)
        registerHero(null)
        mm.revert()
      }
    },
    { scope: pin },
  )

  // the 3D scene, loaded after the page is interactive
  useEffect(() => {
    let destroy: (() => void) | null = null
    let dead = false
    const fr = frame.current!
    const p = pin.current!
    const nav = fr.querySelector('.nav')
    const bars = [...(segs.current?.children ?? [])] as HTMLElement[]
    const onClient = (i: number, dark: boolean) => {
      setClient(i)
      setShown(i)
      shownRef.current = i
      fr.classList.toggle('dark', dark)
      fr.style.setProperty('--fg', dark ? '#fff' : '#0E0E0E')
      nav?.classList.toggle('on-dark', dark)
    }
    import('./hero-scene').then(({ createHeroScene }) => {
      if (dead) return
      const scene = createHeroScene({
        canvas: canvas.current!,
        frame: fr,
        pin: p,
        segs: bars,
        reduce: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
        onClient,
        // after the last client a tap starts again from the first
        onTap: () => goRef.current((shownRef.current + 1) % N),
        onVisible: setHeroOnScreen,
        onProgress: reportProgress,
        onLoaded: markReady,
      })
      if (scene) {
        destroy = scene.destroy
        return
      }
      // no WebGL: a flat frame that still steps through the clients as you scroll
      setNoGL(true)
      markReady()
      let shown = -1
      const step = () => {
        const run = p.offsetHeight - window.innerHeight
        const prog = Math.min(1, Math.max(0, -p.getBoundingClientRect().top / run)) * (N - 1)
        bars.forEach((g, j) => g.querySelector('i')?.style.setProperty('--f', String(Math.min(1, Math.max(0, prog - j + 1)))))
        const i = Math.min(N - 1, Math.round(prog))
        if (i === shown) return
        shown = i
        fr.style.setProperty('--bg', HERO_SETS[i].bg)
        onClient(i, HERO_SETS[i].dark)
      }
      const io = new IntersectionObserver(([e]) => setHeroOnScreen(e.isIntersecting))
      io.observe(p)
      const off = onScroll(step)
      step()
      destroy = () => {
        off()
        io.disconnect()
      }
    })
    return () => {
      dead = true
      destroy?.()
      setHeroOnScreen(false)
    }
  }, [])

  const goTo = (j: number) => {
    const p = pin.current!
    const y = p.offsetTop + ((p.offsetHeight - window.innerHeight) * j) / (N - 1)
    const l = getLenis()
    if (l) l.scrollTo(y, { duration: 1.6 })
    else window.scrollTo({ top: y, behavior: 'smooth' })
  }
  useEffect(() => {
    goRef.current = goTo
  })

  // the work section fills the window, so it lands on its top edge instead of the
  // nav offset Lenis gives other in-page links; touch keeps the native jump
  const toWork = (e: MouseEvent) => {
    const l = getLenis()
    if (!l || e.metaKey || e.ctrlKey || e.shiftKey) return
    e.preventDefault()
    e.stopPropagation()
    l.scrollTo('#work')
  }

  const w = workByKey(HERO_SETS[client].key)

  return (
    <section ref={pin} className="pin" id="pin" aria-label="Introduction" style={{ '--n': N - 1 } as React.CSSProperties}>
      <div className="stick">
        <div ref={frame} className="frame" id="frame">
          <SiteNav variant="hero" />
          {noGL && (
            <div className="nojs" style={{ background: 'var(--bg)', transition: 'background .6s ease' }}>
              {/* still renders of the 3D phones, one per client, for browsers without WebGL */}
              {HERO_SETS.map((s, j) => (
                <picture key={s.key} className={j === client ? 'on' : undefined}>
                  <source media="(max-width: 900px)" srcSet={`/home/hero3d/still-${s.key}-m.jpg`} />
                  <img src={`/home/hero3d/still-${s.key}-d.jpg`} alt="" decoding="async" loading={j === 0 ? 'eager' : 'lazy'} />
                </picture>
              ))}
            </div>
          )}
          <canvas ref={canvas} id="gl" aria-hidden="true" />
          <div className="copy">
            <h1>Websites, online stores and apps, designed and built in Kochi.</h1>
            <p>Invenex Solutions is a software studio working with businesses across India and the UAE.</p>
            <div className="cta">
              <a className="btn btn-pri" href="#contact">
                Start a project
              </a>
              <a className="btn btn-line" href="#work" onClick={toWork}>
                See our work
              </a>
            </div>
            <TrustLine />
          </div>
          <div className="foot">
            <p className="cap" id="cap" aria-live="polite">
              <b>{w.name}</b>. {w.what.replace(' · ', ', ')}.{' '}
              <a href={w.url} target="_blank" rel="noopener noreferrer">
                Visit site <OutIcon />
              </a>
            </p>
            {!noGL && (
              <p className="hint" aria-hidden="true">
                Drag the phones, or click for the next project
              </p>
            )}
            <div ref={segs} className="seg" id="seg" role="group" aria-label="Go to a project">
              {HERO_SETS.map((s, j) => (
                <button type="button" key={s.key} aria-label={`Go to ${workByKey(s.key).name}`} onClick={() => goTo(j)}>
                  <span>
                    <i />
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
