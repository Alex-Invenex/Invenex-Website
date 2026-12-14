'use client'

import { SmartLink } from '../smart-link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { contactInfo, footerNav, socialLinks } from '@/lib/constants'
import { setClient, startCycle } from '@/lib/v2/colour-set'
import { getLenis } from '@/lib/v2/scroll'
import { SplitText } from 'gsap/SplitText'
import { ArrowIcon } from '../icons'
import { ClockFace } from './clock-face'

/*
 * The black footer. A closing line with the two ways to start, four columns
 * (the studio's address and live clocks in the last), a bottom bar, and the
 * giant name, which rises letter by letter as the footer scrolls in. Links
 * slide and pick up the current client's colour on hover. It also starts the
 * site-wide client colour cycle.
 */

const CITIES = [
  { city: 'Kochi', zone: 'Asia/Kolkata', label: 'India, IST' },
  { city: 'Dubai', zone: 'Asia/Dubai', label: 'UAE, GST' },
] as const

type Time = { h: number; m: number; text: string }

function readTime(zone: string): Time {
  const now = new Date()
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', { timeZone: zone, hour: '2-digit', minute: '2-digit', hour12: false })
      .formatToParts(now)
      .map((x) => [x.type, x.value]),
  )
  const text = new Intl.DateTimeFormat('en-US', { timeZone: zone, hour: 'numeric', minute: '2-digit' }).format(now)
  return { h: +p.hour, m: +p.minute, text }
}

const link = (title: string, href: string) => ({ title, href })
const name = (n: string) => socialLinks.find((s) => s.name === n)?.href ?? '#'

export function SiteFooter() {
  const home = usePathname() === '/'
  const ref = useRef<HTMLElement>(null)
  // times only after mount, so the server and client render the same markup
  const [times, setTimes] = useState<Time[] | null>(null)

  useEffect(() => {
    setClient(0)
    const stop = startCycle()
    const tick = () => setTimes(CITIES.map((c) => readTime(c.zone)))
    tick()
    const id = window.setInterval(tick, 30000)
    return () => {
      stop()
      window.clearInterval(id)
    }
  }, [])

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
      gsap.registerPlugin(ScrollTrigger, SplitText)
      gsap.from('.giant span', {
        yPercent: 105,
        ease: 'none',
        stagger: 0.07,
        scrollTrigger: { trigger: ref.current, start: 'top 80%', end: 'bottom bottom', scrub: 0.5 },
      })
      // the closing line rises out of its masks, then the buttons and columns follow
      const say = SplitText.create('.ft-say', { type: 'lines', mask: 'lines' })
      const tl = gsap.timeline({ scrollTrigger: { trigger: ref.current, start: 'top 78%', once: true } })
      tl.from(say.lines, { yPercent: 110, duration: 1.2, ease: 'expo.out', stagger: 0.09 })
        .from('.ft-act > *', { y: 22, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.07 }, 0.35)
        .from('.ft-rule', { scaleX: 0, transformOrigin: '0 50%', duration: 1.4, ease: 'expo.inOut' }, 0.2)
        .from('.ft > div', { y: 26, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.08 }, 0.5)
    },
    { scope: ref },
  )

  const toTop = () => {
    const l = getLenis()
    if (l) l.scrollTo(0, { duration: 1.8 })
    else window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }

  const anchor = (h: string) => (home ? h : '/' + h)
  const company = [
    link('About', '/about'),
    link('Work', '/portfolio'),
    link('Products', anchor('#products')),
    link('Careers', '/careers'),
    link('Pricing', '/pricing'),
    link('Contact', home ? '#contact' : '/contact'),
  ]
  const talk = [
    link(contactInfo.phone, `tel:${contactInfo.phone.replace(/\s/g, '')}`),
    link('WhatsApp', `https://wa.me/${contactInfo.whatsapp.replace(/\D/g, '')}`),
    link('LinkedIn', name('LinkedIn')),
    link('Instagram', name('Instagram')),
  ]
  const ext = (h: string) => h.startsWith('http')

  return (
    <div className="v2 v2-foot-wrap">
      <footer ref={ref} className="v2-foot" aria-label="Site footer">
        <div className="ft-top">
          <h3 className="ft-say">Let&apos;s build something people use every day.</h3>
          <div className="ft-act">
            <SmartLink className="btn btn-wh" href={home ? '#contact' : '/contact'}>
              Start a project <ArrowIcon />
            </SmartLink>
            <a className="mail" href={`mailto:${contactInfo.email}`}>
              {contactInfo.email}
            </a>
          </div>
        </div>
        <div className="ft-rule" aria-hidden="true" />
        <div className="ft">
          <div>
            <h4>Services</h4>
            <ul>
              {footerNav.services.map((l) => (
                <li key={l.title}>
                  <SmartLink href={l.href}>{l.title}</SmartLink>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4>Company</h4>
            <ul>
              {company.map((l) => (
                <li key={l.title}>
                  <SmartLink href={l.href}>{l.title}</SmartLink>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4>Talk to us</h4>
            <ul>
              {talk.map((l) => (
                <li key={l.title}>
                  <SmartLink href={l.href} {...(ext(l.href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                    {l.title}
                  </SmartLink>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4>Studio</h4>
            <address className="ft-addr">
              {contactInfo.address.street}, {contactInfo.address.city}
              <br />
              {contactInfo.address.state} {contactInfo.address.zip}, {contactInfo.address.country}
            </address>
            <div className="clocks">
              {CITIES.map((c, i) => {
                const t = times?.[i]
                return (
                  <div className="clk" key={c.city}>
                    <ClockFace h={t?.h ?? 0} m={t?.m ?? 0} />
                    <div>
                      <b>
                        {c.city} {t?.text ?? ''}
                      </b>
                      <span>{c.label}</span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
        <div className="addr">
          <span>© {new Date().getFullYear()} Invenex Solutions</span>
          <span className="ft-legal">
            <SmartLink href="/privacy">Privacy</SmartLink>
            <SmartLink href="/terms">Terms</SmartLink>
            <button type="button" className="ft-up" onClick={toTop}>
              Back to top
              <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <path d="M6 10.5V1.5M2 5.5l4-4 4 4" />
              </svg>
            </button>
          </span>
        </div>
        <div className="giant" aria-hidden="true">
          {'INVENEX'.split('').map((ch, i) => (
            <span key={i}>
              <i>{ch}</i>
            </span>
          ))}
        </div>
      </footer>
    </div>
  )
}
