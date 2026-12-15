'use client'

import { useEffect, useState } from 'react'
import { contactInfo } from '@/lib/constants'
import { ClockFace } from '../shell/clock-face'

/*
 * The ways to reach us beside the /contact form, set in the homepage's sky
 * (the ContactSky gradient and drifting clouds) as white message cards:
 * email, phone, WhatsApp, the studio address and the hours, with live Kochi
 * and Dubai clocks under them. Every card keeps data-testid="contact-info"
 * and its h3 label, which the contact tests look for.
 */

export const WHATSAPP_HREF = `https://wa.me/${contactInfo.whatsapp.replace(/[^0-9]/g, '')}`

const IC = {
  mail: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3.5 6.5l8.5 6 8.5-6" />
    </svg>
  ),
  phone: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M6.6 3.5h2.6l1.4 4-2 1.3a11 11 0 0 0 6.6 6.6l1.3-2 4 1.4v2.6a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2z" />
    </svg>
  ),
  wa: (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.5-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .5l-.3.5-.4.4c-.1.1-.3.3-.1.6.2.3.7 1.2 1.6 2 1.1 1 2 1.3 2.3 1.4.3.1.4.1.6-.1l.8-1c.2-.3.4-.2.6-.1l2 1c.3.1.5.2.5.3.1.1.1.6-.1 1.1z" />
    </svg>
  ),
  pin: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M12 21s7-6.2 7-11.5a7 7 0 1 0-14 0C5 14.8 12 21 12 21z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </svg>
  ),
  time: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  ),
}

const a = contactInfo.address

/** "+919207640042" reads as "+91 92076 40042"; anything else is shown as is. */
function spaced(n: string) {
  const m = n.replace(/\s/g, '').match(/^\+91(\d{5})(\d{5})$/)
  return m ? `+91 ${m[1]} ${m[2]}` : n
}

const WAYS: {
  ic: keyof typeof IC
  label: string
  value: string
  note?: string
  href?: string
  external?: boolean
}[] = [
  { ic: 'wa', label: 'WhatsApp', value: spaced(contactInfo.whatsapp), note: 'Fastest way to reach us', href: WHATSAPP_HREF, external: true },
  { ic: 'mail', label: 'Email', value: contactInfo.email, note: 'A founder reads every message', href: `mailto:${contactInfo.email}` },
  { ic: 'phone', label: 'Phone', value: contactInfo.phone, href: `tel:${contactInfo.phone.replace(/\s/g, '')}` },
  { ic: 'pin', label: 'Address', value: `${a.street}, ${a.city}, ${a.state}, ${a.country} - ${a.zip}` },
  { ic: 'time', label: 'Business Hours', value: contactInfo.businessHours.ist, note: contactInfo.businessHours.gulf },
]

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

export function ReachPanel() {
  // times only after mount, so the server and client render the same markup
  const [times, setTimes] = useState<Time[] | null>(null)
  useEffect(() => {
    const tick = () => setTimes(CITIES.map((c) => readTime(c.zone)))
    tick()
    const id = window.setInterval(tick, 30000)
    return () => window.clearInterval(id)
  }, [])

  return (
    <aside className="cx-sky" aria-labelledby="reach-h">
      <span className="cloud a" />
      <span className="cloud b" />
      <span className="cloud c" />
      <div className="cx-in">
        <p className="eyebrow">Talk to us</p>
        <h2 id="reach-h">Or reach us directly.</h2>
        <ul className="cx-ways">
          {WAYS.map((w) => {
            const body = (
              <>
                <span className={'cx-ic ' + w.ic}>{IC[w.ic]}</span>
                <span className="cx-t">
                  <h3>{w.label}</h3>
                  <span>{w.value}</span>
                  {w.note && <small>{w.note}</small>}
                </span>
              </>
            )
            return (
              <li key={w.label} className="rv">
                {w.href ? (
                  <a
                    className="cx-way"
                    href={w.href}
                    data-testid="contact-info"
                    {...(w.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  >
                    {body}
                  </a>
                ) : (
                  <div className="cx-way" data-testid="contact-info">
                    {body}
                  </div>
                )}
              </li>
            )
          })}
        </ul>
        <div className="cx-clocks" role="group" aria-label="Local time in our two markets">
          {CITIES.map((c, i) => {
            const t = times?.[i]
            return (
              <div className="cx-clk" key={c.city}>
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
    </aside>
  )
}
