'use client'

import Image from 'next/image'
import { useRef } from 'react'
import { gsap } from 'gsap'
import { useGSAP } from '@gsap/react'
import { CATERFLOW_FEATURES } from '@/lib/v2/home-data'
import { OutIcon } from '../icons'

/* The studio's own products: CaterFlow, then NeemChat. Pictures drift inside their frames as they pass. */
export function Products() {
  const ref = useRef<HTMLElement>(null)
  useGSAP(
    () => {
      const E = 'expo.out'
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo('.cf .shot img', { yPercent: 14 }, { yPercent: -3, ease: 'none', scrollTrigger: { trigger: '.cf', start: 'top bottom', end: 'bottom 30%', scrub: true } })
        gsap.from('.metric', { y: 30, scale: 0.9, autoAlpha: 0, duration: 1, ease: 'back.out(1.7)', scrollTrigger: { trigger: '.cf .shot', start: 'top 62%', once: true } })
        gsap.fromTo('.nc .shot img', { scale: 1.14, yPercent: 5 }, { scale: 1.02, yPercent: -2, ease: 'none', scrollTrigger: { trigger: '.nc', start: 'top bottom', end: 'bottom 30%', scrub: true } })
        gsap.from('.nc .chips span', { y: 16, autoAlpha: 0, duration: 0.7, ease: E, stagger: 0.06, scrollTrigger: { trigger: '.nc .chips', start: 'top 92%', once: true } })
      })
      return () => mm.revert()
    },
    { scope: ref },
  )
  return (
    <section ref={ref} className="blk" id="products" aria-labelledby="p-t" style={{ paddingTop: 0 }}>
      <div className="wrap">
        <div className="ph">
          <div>
            <p className="eyebrow">Our products</p>
            <h2 className="disp" id="p-t">
              We build our own software too.
            </h2>
          </div>
          <p className="lede">Two products of our own, live and in use: one for caterers, one for any business that sells over chat.</p>
        </div>
        <div className="prod">
          <article className="cf rv">
            <div className="txt">
              <span className="live">Live</span>
              <h3>CaterFlow. Catering management, simplified.</h3>
              <p>Software for caterers: take orders, run the kitchen, track stock and deliver every event from one place.</p>
              <ul>
                {CATERFLOW_FEATURES.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
              <a className="btn btn-wh" href="https://caterflow.in" target="_blank" rel="noopener noreferrer">
                Visit CaterFlow <OutIcon />
              </a>
            </div>
            <div className="shot">
              <Image src="/home/brand/caterflow-app.jpg" alt="CaterFlow dashboard showing today's events and an action queue" width={818} height={610} sizes="(max-width: 900px) 100vw, 50vw" />
              <div className="metric m2">
                <b>Quotes to payroll</b>
                <span>Kitchen, inventory, delivery and payments in one system</span>
              </div>
            </div>
          </article>
          <article className="nc rv">
            <div className="shot">
              <Image src="/home/work/prod-neemchat.jpg" alt="NeemChat website on a laptop and a phone" width={1200} height={900} sizes="(max-width: 900px) 100vw, 50vw" />
            </div>
            <div className="txt">
              <span className="live">Live</span>
              <h3>NeemChat. Every customer chat in one inbox.</h3>
              <p>
                WhatsApp, Instagram and Facebook together, so you can answer, book and sell from one place. Businesses set it up themselves in three steps, with an AI
                helper beside them, so no tech team is needed.
              </p>
              <ul>
                <li>WhatsApp, Instagram and Facebook</li>
                <li>Orders and bookings in chat</li>
                <li>Broadcasts to your customers</li>
                <li>Templates and flows</li>
              </ul>
              <div className="chips" aria-label="Made for">
                <span>Online stores</span>
                <span>Restaurants</span>
                <span>Clinics</span>
                <span>Service businesses</span>
              </div>
              <a className="btn btn-wh" href="https://neemchat.com" target="_blank" rel="noopener noreferrer">
                Visit NeemChat <OutIcon />
              </a>
            </div>
          </article>
        </div>
      </div>
    </section>
  )
}
