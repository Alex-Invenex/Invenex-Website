'use client'

import Image from 'next/image'
import { useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { PageHead } from '@/components/v2/page/page-head'
import { Statement } from '@/components/v2/home/statement'
import { Products } from '@/components/v2/home/products'
import { ContactSky } from '@/components/v2/home/contact-sky'
import { SmartLink } from '@/components/v2/smart-link'
import { ArrowIcon, OutIcon } from '@/components/v2/icons'
import { workByKey } from '@/lib/v2/home-data'

/*
 * Company profile (Dec 2026 redesign): the one-page summary of the studio.
 * Head over a large studio shot, six services as an index, brands we have
 * worked with, our own products, a short about band and the contact sky.
 * The anchors #pf-services, #pf-work, #pf-about and #pf-contact are kept.
 * (The standalone static copy in invenex-profile/ is separate and untouched.)
 */

const SERVICES = [
  {
    title: 'Web Development',
    href: '/services/web-development',
    desc: 'Custom websites and web applications built with Next.js, React, and TypeScript. Fast, SEO-optimized, and designed to convert.',
    tags: ['Next.js', 'React', 'TypeScript'],
  },
  {
    title: 'Mobile Apps',
    href: '/services/mobile-development',
    desc: 'Native and cross-platform mobile applications for iOS and Android. Smooth, responsive interfaces that users enjoy using.',
    tags: ['React Native', 'iOS', 'Android'],
  },
  {
    title: 'Platform Development',
    href: '/services/platform-development',
    desc: 'Scalable SaaS platforms and enterprise systems built on cloud infrastructure. Reliable, secure, and engineered for growth.',
    tags: ['AWS', 'Node.js', 'PostgreSQL'],
  },
  {
    title: 'E-Commerce Solutions',
    href: '/services/ecommerce',
    desc: 'End-to-end online stores and marketplaces. From product catalogs to checkout flows, we build commerce experiences that drive revenue.',
    tags: ['Shopify', 'WooCommerce', 'Stripe'],
  },
  {
    title: 'Social Media Marketing',
    href: '/services/social-media',
    desc: 'Data-driven social media strategies that grow your audience and engagement. Content creation, ad campaigns, and performance analytics.',
    tags: ['Instagram', 'Meta Ads', 'Analytics'],
  },
  {
    title: 'Digital Strategy',
    href: '/services/digital-strategy',
    desc: 'Digital roadmaps that align technology with business goals. Market research, competitive analysis, and growth frameworks.',
    tags: ['Consulting', 'Analytics', 'Growth'],
  },
]

// Brands named on the old profile; pictures and one-liners come from the homepage data.
const BRANDS = ['cooltech', 'ginger', 'grabtogo', 'ziera']

const STATS = [
  { b: '16', span: 'Client projects live in India and the UAE' },
  { b: '12', span: 'Five-star reviews on Google' },
  { b: '2', span: 'Products of our own, CaterFlow and NeemChat' },
  { b: '2024', span: 'The year the studio opened in Kerala' },
]

export function ProfileClient() {
  const root = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      gsap.registerPlugin(ScrollTrigger)
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // the head picture drifts inside its frame and the frame opens out as it rises
        gsap.fromTo('.ifr-in', { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: '.ifr', start: 'top bottom', end: 'bottom top', scrub: true } })
        gsap.fromTo('.ifr', { clipPath: 'inset(0% 4% 0% 4% round 32px)' }, { clipPath: 'inset(0% 0% 0% 0% round 32px)', ease: 'none', scrollTrigger: { trigger: '.ifr', start: 'top 90%', end: 'top 25%', scrub: true } })
        // service rows rise one by one
        gsap.utils.toArray<HTMLElement>('.cr-svc > li').forEach((li) => {
          gsap.from(li, { y: 40, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: li, start: 'top 90%', once: true } })
        })
        // brand pictures settle from a slight zoom
        gsap.utils.toArray<HTMLElement>('.cr-brand .pic img').forEach((img) => {
          gsap.fromTo(img, { scale: 1.15 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: img, start: 'top bottom', end: 'bottom 40%', scrub: true } })
        })
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  return (
    <div ref={root}>
      <PageHead
        eyebrow="Company profile"
        title={
          <>
            We build the systems businesses <em>actually run on.</em>
          </>
        }
        lede="Invenex Solutions is a web development and digital solutions studio in Koratty, Thrissur, Kerala, building websites, apps and platforms for businesses in India and the UAE."
        actions={
          <>
            <SmartLink className="btn btn-pri" href="/pricing">
              See pricing <ArrowIcon />
            </SmartLink>
            <SmartLink className="btn btn-line" href="#pf-work">
              View our work
            </SmartLink>
          </>
        }
      >
        <div className="ifr">
          <div className="ifr-in">
            <Image src="/home/stage/belljem.jpg" alt="Belljem Homes website on a laptop and phone, a studio shot" fill priority sizes="100vw" />
          </div>
        </div>
        <div className="wrap" style={{ marginTop: 'clamp(40px,4vw,64px)' }}>
          <div className="istats rv">
            {STATS.map((s) => (
              <div key={s.span}>
                <b>{s.b}</b>
                <span>{s.span}</span>
              </div>
            ))}
          </div>
        </div>
      </PageHead>

      <section className="blk" id="pf-services" aria-labelledby="pf-services-t">
        <div className="wrap">
          <div className="ph">
            <div>
              <p className="eyebrow">What we do</p>
              <h2 className="disp" id="pf-services-t">
                Services engineered for growth.
              </h2>
            </div>
            <p className="lede">One team building across web, mobile, platforms and growth.</p>
          </div>
          <ol className="cr-svc">
            {SERVICES.map((s, i) => (
              <li key={s.title}>
                <span className="n">0{i + 1}</span>
                <h3>
                  <SmartLink href={s.href}>{s.title}</SmartLink>
                </h3>
                <div>
                  <p>{s.desc}</p>
                  <div className="tags">
                    {s.tags.map((t) => (
                      <span key={t}>{t}</span>
                    ))}
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="blk" id="pf-work" aria-labelledby="pf-work-t" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="ph">
            <div>
              <p className="eyebrow">Selected work</p>
              <h2 className="disp" id="pf-work-t">
                Brands we have worked with.
              </h2>
            </div>
            <SmartLink className="btn btn-line" href="/portfolio">
              See all 16 projects <ArrowIcon />
            </SmartLink>
          </div>
          <div className="cr-brands">
            {BRANDS.map((k) => {
              const w = workByKey(k)
              return (
                <a className="cr-brand rv" key={k} href={w.url} target="_blank" rel="noopener noreferrer">
                  <div className="pic">
                    <Image src={`/home/work/${k}-s.jpg`} alt={`${w.name} website in a studio shot`} fill sizes="(max-width: 760px) 100vw, (max-width: 1100px) 50vw, 25vw" />
                  </div>
                  <div className="cap">
                    <div>
                      <b>{w.name}</b>
                      <span>{w.what}</span>
                    </div>
                    <OutIcon />
                  </div>
                </a>
              )
            })}
          </div>
        </div>
      </section>

      <Products />
      <div className="wrap">
        <p className="cr-next rv">
          <span className="pill">In development</span>
          <span>
            <b>Invenex ERP.</b> An enterprise resource platform engineered for growth, built by the same team.
          </span>
        </p>
      </div>

      <div id="pf-about">
        <Statement
          title="About Invenex"
          text="We are a digital studio building websites, mobile apps and platforms for businesses, from custom sites to scalable SaaS products of our own. Built in Kerala, working across India and the UAE."
          highlight={['Kerala', 'India', 'UAE']}
          facts={[]}
        />
      </div>

      <div id="pf-contact" style={{ paddingTop: 'clamp(80px,9vw,140px)' }}>
        <ContactSky />
      </div>
    </div>
  )
}
