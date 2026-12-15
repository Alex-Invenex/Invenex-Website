'use client'

import Image from 'next/image'
import { useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { PageHead } from '@/components/v2/page/page-head'
import { Statement } from '@/components/v2/home/statement'
import { ContactSky } from '@/components/v2/home/contact-sky'
import { SmartLink } from '@/components/v2/smart-link'
import { ArrowIcon, OutIcon } from '@/components/v2/icons'
import { Price } from '@/components/pricing/price'
import { TIERS } from '@/lib/pricing'

/*
 * Products (Dec 2026 redesign). Our own software, grown from the homepage's
 * Products panels: the head with both products side by side, why we run our
 * own (the lit-word band), a chapter each for CaterFlow and NeemChat with
 * their real studio shots, Invenex ERP as the next one, and the Platform
 * price for anyone who wants one built. Facts only: the CaterFlow trial and
 * order figures were dropped because caterflow.in no longer shows them.
 * Styles: v2-products.css (.pd-*).
 */

const platformTier = TIERS.find((tier) => tier.id === 'platform')!

const CATERFLOW_FEATURES = [
  'Order management',
  'Inventory tracking',
  'Staff scheduling',
  'Financial reports',
  'Customer portal',
  'Mobile app for field staff',
]

const NEEMCHAT_FEATURES = ['WhatsApp, Instagram and Facebook', 'Orders and bookings in chat', 'Broadcasts to your customers', 'Templates and flows']

const NEEMCHAT_FOR = ['Online stores', 'Restaurants', 'Clinics', 'Service businesses']

const ERP_FEATURES = ['CRM & Sales Pipeline', 'Project Management', 'HR & Payroll', 'Accounting & Invoicing', 'Inventory Management', 'Custom Workflows']

const PAIR = [
  {
    href: '#caterflow',
    name: 'CaterFlow',
    what: 'Catering management',
    src: '/home/work/svc-caterflow.jpg',
    alt: 'The CaterFlow website on a laptop: Every event, end to end',
    w: 1000,
    h: 800,
  },
  {
    href: '#neemchat',
    name: 'NeemChat',
    what: 'Every customer chat in one inbox',
    src: '/home/work/prod-neemchat.jpg',
    alt: 'The NeemChat website on a laptop and a phone',
    w: 1200,
    h: 900,
  },
]

export function ProductsClient() {
  const root = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      gsap.registerPlugin(ScrollTrigger)
      const E = 'expo.out'
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // pictures drift inside their frames as they pass
        gsap.utils.toArray<HTMLElement>('.pd-pan').forEach((el) => {
          gsap.fromTo(el, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } })
        })
        gsap.utils.toArray<HTMLElement>('.pd-dash img').forEach((el) => {
          gsap.fromTo(el, { yPercent: 10 }, { yPercent: -2, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom 30%', scrub: true } })
        })
        gsap.utils.toArray<HTMLElement>('.pd-zoom').forEach((el) => {
          gsap.fromTo(el, { scale: 1.12 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom 40%', scrub: true } })
        })
        // feature lists and chips arrive one after another
        gsap.utils.toArray<HTMLElement>('.pd-feats, .pd-chips, .pd-plan').forEach((list) => {
          gsap.from(list.children, { y: 18, opacity: 0, duration: 0.8, ease: E, stagger: 0.06, scrollTrigger: { trigger: list, start: 'top 90%', once: true } })
        })
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  return (
    <div ref={root}>
      <PageHead
        id="products-hero-title"
        eyebrow="Our products"
        title={
          <>
            We build products too, <em>and run them ourselves.</em>
          </>
        }
        lede="Beyond client work we build our own software: CaterFlow for caterers, and NeemChat for any business that sells over chat. Invenex ERP is next."
        actions={
          <>
            <a className="btn btn-pri" href="#caterflow">
              Meet the products <ArrowIcon />
            </a>
            <SmartLink className="btn btn-line" href="/pricing">
              See pricing
            </SmartLink>
          </>
        }
      >
        <div className="wrap">
          <div className="pd-pair">
            {PAIR.map((p, i) => (
              <a className="pd-tile" href={p.href} key={p.name}>
                <div className="pd-frame">
                  <div className="pd-pan">
                    <Image src={p.src} alt={p.alt} width={p.w} height={p.h} sizes="(max-width: 760px) 100vw, 50vw" priority={i === 0} />
                  </div>
                  <span className="pd-live">Live</span>
                </div>
                <div className="pd-cap">
                  <span className="n">0{i + 1}</span>
                  <b>{p.name}</b>
                  <span className="w">{p.what}</span>
                  <i aria-hidden="true">
                    <ArrowIcon />
                  </i>
                </div>
              </a>
            ))}
          </div>
        </div>
      </PageHead>

      <Statement
        title="Why we run our own products"
        text="Running our own products is why we are different. We make the expensive mistakes, in onboarding, support and keeping customers, at our own cost before they can reach yours."
        highlight={['own', 'yours']}
        facts={[
          { b: '2', span: 'Products of our own, live and in use: CaterFlow and NeemChat' },
          { b: '1', span: 'More on the way: Invenex ERP, for catering and food service' },
          { b: '16', span: 'Client projects live in India and the UAE, built by the same team' },
        ]}
      />

      {/* ── CaterFlow ───────────────────────────────────── */}
      <section className="blk pd-prod" id="caterflow" aria-labelledby="caterflow-title" data-testid="caterflow-section">
        <div className="wrap">
          <div className="ph">
            <div>
              <p className="eyebrow">01 · Live product</p>
              <h2 className="disp" id="caterflow-title">
                CaterFlow
              </h2>
            </div>
            <p className="lede">Catering management, simplified. Every event, end to end.</p>
          </div>

          <div className="pd-wide rv">
            <div className="pd-pan">
              <Image src="/home/brand/caterflow-cover.jpg" alt="A CaterFlow delivery truck on a city street" width={1500} height={1000} sizes="(max-width: 1320px) 100vw, 1320px" />
            </div>
          </div>

          <div className="pd-split">
            <div className="pd-txt rv">
              <span className="pd-live">Live Product</span>
              <h3>A complete catering management platform.</h3>
              <p>
                Manage orders, inventory, staff and finances in one place. Quotes, kitchen, delivery, payments and payroll live in one system, so nothing lives in a
                spreadsheet or a WhatsApp group.
              </p>
              <ul className="pd-feats" aria-label="CaterFlow features">
                {CATERFLOW_FEATURES.map((f, i) => (
                  <li key={f}>
                    <span>0{i + 1}</span>
                    {f}
                  </li>
                ))}
              </ul>
              <a className="btn btn-ink" href="https://caterflow.in" target="_blank" rel="noopener noreferrer" data-testid="caterflow-link">
                Visit CaterFlow <OutIcon />
              </a>
            </div>
            <div className="pd-shot pd-cf rv">
              <div className="pd-dash">
                <Image src="/home/brand/caterflow-app.jpg" alt="The CaterFlow dashboard: today's events at a glance and an action queue" width={818} height={610} sizes="(max-width: 900px) 100vw, 50vw" />
              </div>
              <div className="pd-note">
                <b>Quotes to payroll</b>
                <span>Kitchen, inventory, delivery and payments in one system</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── NeemChat ────────────────────────────────────── */}
      <section className="blk pd-prod" id="neemchat" aria-labelledby="neemchat-title">
        <div className="wrap">
          <div className="ph">
            <div>
              <p className="eyebrow">02 · Live product</p>
              <h2 className="disp" id="neemchat-title">
                NeemChat
              </h2>
            </div>
            <p className="lede">Every customer chat in one inbox, for any business that sells over chat.</p>
          </div>

          <div className="pd-split rev">
            <div className="pd-shot pd-nc rv">
              <div className="pd-zoom">
                <Image src="/home/work/prod-neemchat.jpg" alt="The NeemChat website on a laptop and a phone" width={1200} height={900} sizes="(max-width: 900px) 100vw, 50vw" />
              </div>
            </div>
            <div className="pd-txt rv">
              <span className="pd-live">Live Product</span>
              <h3>Answer, book and sell from one place.</h3>
              <p>
                WhatsApp, Instagram and Facebook together, so you can answer, book and sell from one inbox. Businesses set it up themselves in three steps, with an AI
                helper beside them, so no tech team is needed.
              </p>
              <ul className="pd-feats" aria-label="NeemChat features">
                {NEEMCHAT_FEATURES.map((f, i) => (
                  <li key={f}>
                    <span>0{i + 1}</span>
                    {f}
                  </li>
                ))}
              </ul>
              <div className="pd-for">
                <p>Made for</p>
                <ul className="pd-chips">
                  {NEEMCHAT_FOR.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              </div>
              <a className="btn btn-ink" href="https://neemchat.com" target="_blank" rel="noopener noreferrer">
                Visit NeemChat <OutIcon />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ── Invenex ERP ─────────────────────────────────── */}
      <section className="blk pd-prod" id="erp" aria-labelledby="invenex-erp-title" data-testid="invenex-erp-section">
        <div className="wrap">
          <div className="pd-erp rv">
            <div className="pd-erp-t">
              <p className="pd-soon">Coming Soon</p>
              <h2 className="disp" id="invenex-erp-title">
                Invenex ERP
              </h2>
              <p>ERP built for catering and food service businesses, by the team behind CaterFlow.</p>
              <SmartLink className="btn btn-wh" href="/contact?intent=erp-waitlist">
                Join the waitlist <ArrowIcon />
              </SmartLink>
            </div>
            <div className="pd-erp-b">
              <p className="pd-erp-l">What it will cover</p>
              <ul className="pd-plan" aria-label="Invenex ERP planned features">
                {ERP_FEATURES.map((f, i) => (
                  <li key={f}>
                    <span>0{i + 1}</span>
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ── Build yours ─────────────────────────────────── */}
      <section className="blk pd-prod pd-last" aria-labelledby="build-yours-title">
        <div className="wrap">
          <div className="pd-build">
            <div className="ph">
              <div>
                <p className="eyebrow">Client work</p>
                <h2 className="disp" id="build-yours-title">
                  Want us to build yours?
                </h2>
              </div>
            </div>
            <div className="pd-build-b rv">
              <p className="pd-build-l">We bring the same care to client projects: the system your business runs on, with accounts, payments, dashboards and an app.</p>
              <p className="pd-build-p">
                <span>Platform builds are</span>
                <b>
                  <Price amount={platformTier.price} animate />
                </b>
                <span>Fixed price · {platformTier.timeline}</span>
              </p>
              <p className="pd-build-n">
                See{' '}
                <SmartLink href="/pricing" className="pd-ul">
                  pricing
                </SmartLink>{' '}
                for all five build tiers and the care plans.
              </p>
              <div className="pd-build-a">
                <SmartLink className="btn btn-pri" href="/contact">
                  Book a 15-min fit call <ArrowIcon />
                </SmartLink>
                <SmartLink className="btn btn-line" href="/pricing">
                  See pricing
                </SmartLink>
              </div>
            </div>
          </div>
        </div>
      </section>

      <ContactSky />
    </div>
  )
}
