'use client'

import { SmartLink } from '../smart-link'
import { TrustLine } from '../page/trust-line'
import { useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'
import { contactInfo } from '@/lib/constants'

/*
 * The sky contact band. Clouds sit at different depths, the headline rises
 * word by word, and the three ways to reach us arrive like messages: a typing
 * bubble first, then the card opens out of it.
 */
const WA = `https://wa.me/${contactInfo.whatsapp.replace(/\D/g, '')}`

const IC = {
  wa: (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.5-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .5l-.3.5-.4.4c-.1.1-.3.3-.1.6.2.3.7 1.2 1.6 2 1.1 1 2 1.3 2.3 1.4.3.1.4.1.6-.1l.8-1c.2-.3.4-.2.6-.1l2 1c.3.1.5.2.5.3.1.1.1.6-.1 1.1z" />
    </svg>
  ),
  ml: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3.5 6.5l8.5 6 8.5-6" />
    </svg>
  ),
  gl: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.5 3.8 5.5 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3z" />
    </svg>
  ),
}

const MSGS = [
  { ic: 'wa', title: 'WhatsApp', line: contactInfo.phone, note: 'Fastest way to reach us', href: WA },
  { ic: 'ml', title: 'Email', line: contactInfo.email, note: 'Mon to Fri, 9:00 AM to 6:00 PM IST', href: `mailto:${contactInfo.email}` },
  { ic: 'gl', title: 'Gulf clients', line: 'We work your hours. Sun to Thu, and WhatsApp any time.', note: 'Clients across the UAE', href: WA },
] as const

export function ContactSky() {
  const ref = useRef<HTMLElement>(null)
  useGSAP(
    () => {
      gsap.registerPlugin(ScrollTrigger, SplitText)
      const E = 'expo.out'
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        ;(
          [
            ['a', -140],
            ['b', 120],
            ['c', -70],
            ['d', 180],
          ] as const
        ).forEach(([k, y]) =>
          gsap.fromTo('.cloud.' + k, { '--cy': -y / 2 + 'px' }, { '--cy': y / 2 + 'px', ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top bottom', end: 'bottom top', scrub: true } }),
        )
        SplitText.create('#c-t', {
          type: 'words',
          mask: 'words',
          autoSplit: true,
          onSplit: (s) => gsap.from(s.words, { yPercent: 110, duration: 1.1, ease: E, stagger: 0.05, scrollTrigger: { trigger: ref.current, start: 'top 65%', once: true } }),
        })
        gsap.from('.skt p, .skt .btn', { y: 24, opacity: 0, duration: 1, ease: E, stagger: 0.08, delay: 0.4, scrollTrigger: { trigger: ref.current, start: 'top 65%', once: true } })
        const msgs = gsap.utils.toArray<HTMLElement>('.msg')
        const RAD = '22px 22px 6px 22px'
        const small = (m: HTMLElement) => `inset(${m.offsetHeight - 48}px 0px 0px ${m.offsetWidth - 80}px round 24px 24px 24px 24px)`
        gsap.set(msgs, { opacity: 0, clipPath: (_i: number, m: HTMLElement) => small(m) })
        gsap.set(msgs.flatMap((m) => [m.querySelector('.ic'), m.querySelector('.mt')]), { opacity: 0, y: 10 })
        const chat = gsap.timeline({ paused: true })
        msgs.forEach((m, i) => {
          chat
            .fromTo(m, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out' }, i ? '+=.15' : 0)
            .to(m, { clipPath: `inset(0px 0px 0px 0px round ${RAD})`, duration: 0.75, ease: 'expo.inOut' }, '+=.75')
            .to(m.querySelector('.dots'), { autoAlpha: 0, duration: 0.2 }, '<')
            .to([m.querySelector('.ic'), m.querySelector('.mt')], { opacity: 1, y: 0, duration: 0.6, ease: E, stagger: 0.06 }, '<.35')
            .set(m, { clearProps: 'clipPath' })
        })
        ScrollTrigger.create({ trigger: '.msgs', start: 'top 75%', once: true, onEnter: () => void chat.play() })
      })
      return () => mm.revert()
    },
    { scope: ref },
  )
  return (
    <section ref={ref} className="sky" id="contact" aria-labelledby="c-t">
      <span className="cloud a" />
      <span className="cloud b" />
      <span className="cloud c" />
      <span className="cloud d" />
      <div className="inner">
        <div className="skt">
          <h2 id="c-t">Have a project in mind? Tell us about it.</h2>
          <p className="l">Send a few lines about your business and what you need. We reply within one working day, in your time zone.</p>
          <div className="cta">
            <SmartLink className="btn btn-ink" href="/contact">
              Start a project
            </SmartLink>
            <SmartLink className="btn btn-wh" href="/pricing">
              See pricing
            </SmartLink>
          </div>
          <TrustLine />
        </div>
        <div className="msgs">
          {MSGS.map((m) => (
            <a className="msg" href={m.href} key={m.title} {...(m.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
              <span className={'ic ' + m.ic}>{IC[m.ic]}</span>
              <span className="mt">
                <b>{m.title}</b>
                <span>{m.line}</span>
                <small>{m.note}</small>
              </span>
              <span className="dots" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}
