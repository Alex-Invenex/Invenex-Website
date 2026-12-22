'use client'

import Image from 'next/image'
import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { SplitText } from 'gsap/SplitText'
import { VOICES } from '@/lib/v2/home-data'

/*
 * Client testimonials, one at a time, each beside that client's own site.
 * Tabs with arrow keys; autoplay every 7 s while on screen, paused under the
 * pointer or keyboard focus, off with reduced motion. The quotes are word for
 * word from the live site. The first quote is server-rendered; switching is
 * done on the DOM (SplitText rewrites the quote), so this component never re-renders.
 */
export function Voices() {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    gsap.registerPlugin(SplitText)
    const sec = ref.current!
    const q = sec.querySelector<HTMLElement>('#vq')!
    const qt = sec.querySelector<HTMLElement>('#vqt')!
    const qc = sec.querySelector<HTMLElement>('#vqc')!
    const tabs = [...sec.querySelectorAll<HTMLButtonElement>('.vtabs button')]
    const imgs = [...sec.querySelectorAll<HTMLElement>('.vimg img')]
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let vi = 0
    let split: SplitText | null = null
    let t = 0
    let paused = false
    let inView = false
    const tweens: gsap.core.Animation[] = []

    // autoplay changes stay silent for screen readers; a tab the visitor picks is announced
    const show = (i: number, chosen = false) => {
      q.setAttribute('aria-live', chosen ? 'polite' : 'off')
      if (i === vi) return
      const v = VOICES[i]
      const prev = imgs[vi]
      vi = i
      tabs.forEach((b, j) => {
        b.setAttribute('aria-selected', String(j === i))
        b.tabIndex = j === i ? 0 : -1
        b.style.setProperty('--t', '0')
      })
      q.setAttribute('aria-labelledby', 'vt' + i)
      q.style.setProperty('--vb', v.bg)
      q.style.setProperty('--vf', v.fg)
      split?.revert()
      qt.textContent = '“' + v.quote + '”'
      qc.innerHTML = ''
      const b = document.createElement('b')
      b.textContent = v.name
      const s = document.createElement('span')
      s.textContent = 'Founder, ' + v.company
      qc.append(b, s)
      imgs.forEach((im) => im.classList.remove('on'))
      imgs[i].classList.add('on')
      if (reduce) return
      split = SplitText.create(qt, { type: 'words', mask: 'words' })
      tweens.push(gsap.from(split.words, { yPercent: 105, duration: 0.9, ease: 'expo.out', stagger: 0.012 }))
      tweens.push(gsap.from(qc, { y: 14, autoAlpha: 0, duration: 0.7, ease: 'expo.out', delay: 0.25 }))
      prev.style.opacity = '1'
      prev.style.zIndex = '0'
      imgs[i].style.zIndex = '1'
      tweens.push(
        gsap.fromTo(
          imgs[i],
          { clipPath: 'inset(0% 0% 0% 100%)', scale: 1.12 },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            scale: 1,
            duration: 1.1,
            ease: 'expo.inOut',
            onComplete: () => {
              prev.style.opacity = ''
              prev.style.zIndex = ''
            },
          },
        ),
      )
    }

    const offs: (() => void)[] = []
    const on = <K extends keyof HTMLElementEventMap>(el: HTMLElement, ev: K, fn: (e: HTMLElementEventMap[K]) => void) => {
      el.addEventListener(ev, fn)
      offs.push(() => el.removeEventListener(ev, fn))
    }
    tabs.forEach((b, i) => {
      on(b, 'click', () => {
        show(i, true)
        t = 0
      })
      on(b, 'keydown', (e) => {
        const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
        if (!d) return
        const j = (vi + d + VOICES.length) % VOICES.length
        show(j, true)
        tabs[j].focus()
        t = 0
      })
    })

    let raf = 0
    let io: IntersectionObserver | null = null
    if (!reduce) {
      io = new IntersectionObserver(([e]) => (inView = e.isIntersecting), { threshold: 0.35 })
      io.observe(sec)
      on(sec, 'pointerenter', () => (paused = true))
      on(sec, 'pointerleave', () => (paused = false))
      on(sec, 'focusin', () => (paused = true))
      on(sec, 'focusout', () => (paused = false))
      let last = performance.now()
      const loop = (now: number) => {
        raf = requestAnimationFrame(loop)
        const dt = Math.min(0.1, (now - last) / 1000)
        last = now
        if (!inView || paused) return
        t += dt / 7
        tabs[vi].style.setProperty('--t', String(Math.min(1, t)))
        if (t >= 1) {
          t = 0
          show((vi + 1) % VOICES.length)
        }
      }
      raf = requestAnimationFrame(loop)
      // the panel and picture rise together, then the tabs
      tweens.push(gsap.from('.vq,.vimg', { y: 60, autoAlpha: 0, duration: 1.2, ease: 'expo.out', stagger: 0.12, scrollTrigger: { trigger: sec.querySelector('.vox'), start: 'top 85%', once: true } }))
      tweens.push(gsap.from(tabs, { y: 24, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.06, scrollTrigger: { trigger: sec.querySelector('.vtabs'), start: 'top 92%', once: true } }))
    }

    return () => {
      cancelAnimationFrame(raf)
      io?.disconnect()
      offs.forEach((f) => f())
      tweens.forEach((tw) => {
        tw.scrollTrigger?.kill()
        tw.kill()
      })
      split?.revert()
    }
  }, [])

  const first = VOICES[0]
  return (
    <section ref={ref} className="blk" id="voices" aria-labelledby="v-t" style={{ paddingTop: 0 }}>
      <div className="wrap">
        <div className="ph">
          <div>
            <p className="eyebrow">From our clients</p>
            <h2 className="disp" id="v-t">
              In their own words.
            </h2>
          </div>
          <p className="lede">Founders we have designed and built for, on what changed after launch.</p>
        </div>
        <div className="vox">
          <figure className="vq" id="vq" role="tabpanel" aria-live="off" aria-labelledby="vt0" style={{ '--vb': first.bg, '--vf': first.fg } as React.CSSProperties}>
            <blockquote id="vqt">{'“' + first.quote + '”'}</blockquote>
            <figcaption id="vqc">
              <b>{first.name}</b>
              <span>Founder, {first.company}</span>
            </figcaption>
          </figure>
          <div className="vimg">
            {VOICES.map((v, i) => (
              <Image key={v.key} className={i === 0 ? 'on' : undefined} src={`/home/work/${v.key}.jpg`} alt={`${v.company} website on a laptop and a phone`} width={1600} height={1000} sizes="(max-width: 760px) 100vw, 45vw" />
            ))}
          </div>
        </div>
        <div className="vtabs" role="tablist" aria-label="Choose a client">
          {VOICES.map((v, i) => (
            <button type="button" role="tab" id={'vt' + i} key={v.key} aria-controls="vq" aria-selected={i === 0} tabIndex={i === 0 ? 0 : -1}>
              {v.company}
              <i />
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
