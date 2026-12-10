'use client'

import { SmartLink } from '../smart-link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { contactInfo, footerNav, socialLinks } from '@/lib/constants'
import { setClient, startCycle } from '@/lib/v2/colour-set'
import { ClockFace } from './clock-face'

/*
 * The black footer. Links slide and pick up the current client's colour on
 * hover; the giant name rises letter by letter as the footer scrolls in.
 * It also starts the site-wide client colour cycle.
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
      gsap.registerPlugin(ScrollTrigger)
      gsap.from('.giant span', {
        yPercent: 105,
        ease: 'none',
        stagger: 0.07,
        scrollTrigger: { trigger: ref.current, start: 'top 80%', end: 'bottom bottom', scrub: 0.5 },
      })
    },
    { scope: ref },
  )

  const anchor = (h: string) => (home ? h : '/' + h)
  const company = [
    link('About', '/about'),
    link('Work', anchor('#work')),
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
    <div className="v2">
      <footer ref={ref} className="v2-foot" aria-label="Site footer">
        <div className="ft">
          <div>
            <h3>Let&apos;s build something people use every day.</h3>
            <a className="mail" href={`mailto:${contactInfo.email}`}>
              {contactInfo.email}
            </a>
          </div>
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
        </div>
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
        <div className="addr">
          <span>
            {contactInfo.address.street}, {contactInfo.address.city}, {contactInfo.address.state} {contactInfo.address.zip},{' '}
            {contactInfo.address.country}
          </span>
          <span>
            <SmartLink href="/privacy">Privacy</SmartLink> · <SmartLink href="/terms">Terms</SmartLink> · © {new Date().getFullYear()} Invenex Solutions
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
