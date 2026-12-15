'use client'

import { PageHead } from '@/components/v2/page/page-head'
import { SmartLink } from '@/components/v2/smart-link'
import { ArrowIcon, OutIcon } from '@/components/v2/icons'
import { QuoteForm } from '@/components/v2/contact/quote-form'
import { ReachPanel, WHATSAPP_HREF } from '@/components/v2/contact/reach-panel'
import { CalEmbed } from '@/components/ui/cal-embed'
import { contactInfo } from '@/lib/constants'
import { calLink } from '@/lib/site-config'

/*
 * Contact (Dec 2026 redesign). The head, then the enquiry form with plenty of
 * room and the ways to reach us beside it in the homepage's sky, then two
 * next steps for people who already know what they need. When a Cal.com link
 * is configured the booking calendar takes the form's place, as before.
 */

const NEXT = [
  {
    href: '/build-your-project',
    eyebrow: 'Know what you need?',
    title: 'Build your project',
    text: 'Pick your services, tick the features you want and send the list. We reply within two working days with pricing and a timeline for exactly that.',
    cta: 'Open the scope builder',
    ink: true,
  },
  {
    href: '/pricing',
    eyebrow: 'Want a number first?',
    title: 'See our prices',
    text: 'Every plan and price is on the site, in your currency. No quote calls, no haggling.',
    cta: 'See pricing',
    ink: false,
  },
]

export function ContactClient() {
  return (
    <>
      <PageHead
        id="contact-hero-heading"
        eyebrow="Contact"
        title={
          <>
            Tell us what <em>you&apos;re building.</em>
          </>
        }
        lede="Fifteen minutes, and we'll both know if this is a fit. Not a sales call: if we're not the right people, we'll say so and point you elsewhere."
        actions={
          <>
            <a className="btn btn-pri" href={WHATSAPP_HREF} target="_blank" rel="noopener noreferrer">
              Message us on WhatsApp <OutIcon />
            </a>
            <a className="btn btn-line" href={`mailto:${contactInfo.email}`}>
              {contactInfo.email}
            </a>
          </>
        }
      />

      <section className="blk cx" aria-labelledby="contact-form-heading">
        <div className="wrap cx-grid">
          <div className="cx-main">
            {calLink ? (
              <div className="cx-cal" data-testid="cal-booking-panel">
                <p className="eyebrow">Book a call</p>
                <h2 id="contact-form-heading" className="cx-h">
                  15 minutes, and we&apos;ll both know if this is a fit.
                </h2>
                <p className="cx-sub">
                  Not a sales call. We&apos;ll ask what you&apos;re trying to do, tell you honestly whether we&apos;re the
                  right people, and point you elsewhere if we&apos;re not.
                </p>
                <div className="cx-calbox">
                  <CalEmbed link={calLink} />
                </div>
                <a
                  className="btn btn-line cx-wa"
                  href={WHATSAPP_HREF}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="contact-whatsapp-cta"
                >
                  Message us on WhatsApp <OutIcon />
                </a>
              </div>
            ) : (
              <>
                <p className="eyebrow">Write to us</p>
                <h2 id="contact-form-heading" className="cx-h">
                  A few lines is plenty.
                </h2>
                <p className="cx-sub">
                  Five quick questions. A founder reads every message and replies within one working day, in your time
                  zone.
                </p>
                <QuoteForm />
              </>
            )}

            <p className="cx-price">
              Looking for prices? They&apos;re all published,{' '}
              <SmartLink href="/pricing">see pricing</SmartLink>.
            </p>
          </div>

          <ReachPanel />
        </div>
      </section>

      <section className="blk cx-next-s" aria-labelledby="next-t">
        <div className="wrap">
          <div className="ph">
            <div>
              <p className="eyebrow">Other ways to start</p>
              <h2 className="disp" id="next-t">
                Already know what you need?
              </h2>
            </div>
            <p className="lede">Skip the back and forth. Scope it yourself, or check the price before we talk.</p>
          </div>
          <div className="cx-next">
            {NEXT.map((n) => (
              <SmartLink key={n.href} href={n.href} className={'cx-nc rv' + (n.ink ? ' ink' : '')}>
                <span className="cx-ne">{n.eyebrow}</span>
                <h3>{n.title}</h3>
                <p>{n.text}</p>
                <span className="cx-go-l">
                  {n.cta} <ArrowIcon />
                </span>
              </SmartLink>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
