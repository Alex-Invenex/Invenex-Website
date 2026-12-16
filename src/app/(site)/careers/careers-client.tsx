'use client'

import Image from 'next/image'
import { useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { PageHead } from '@/components/v2/page/page-head'
import { ContactSky } from '@/components/v2/home/contact-sky'
import { SmartLink } from '@/components/v2/smart-link'
import { ArrowIcon } from '@/components/v2/icons'
import { JobRows } from '@/components/v2/careers/job-rows'
import { workByKey } from '@/lib/v2/home-data'
import { getJobListings } from '@/lib/jobs'

/*
 * Careers (Dec 2026 redesign). The head, then a strip of the studio's recent
 * work that slides as the page scrolls; life at Invenex beside the four
 * founders; four reasons to join; the stack as a wall of words; the open
 * roles with their department filters, and a card for anyone whose role is
 * not listed. Job data comes from lib/jobs, as before.
 */

const jobs = getJobListings()

const SHOTS = ['belljem', 'rootmade', 'alshahama', 'ahazz', 'sebans', 'grabtogo', 'qbyrayeesa']

const BENEFITS = [
  { title: 'Modern Tech Stack', text: 'Work with Next.js, TypeScript, React, and more.' },
  { title: 'Flexible Work', text: 'Remote-friendly with flexible hours.' },
  { title: 'Learning Budget', text: 'Annual budget for courses and conferences.' },
  { title: 'Competitive Pay', text: 'Market-rate compensation plus bonuses.' },
]

const TECH = ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Node.js', 'PostgreSQL', 'Sanity', 'Vercel']

const FOUNDERS = [
  { name: 'Lijo Varghese', role: 'Founder & Mentor', image: '/team/lijo-varghese.jpg' },
  { name: 'Alex Sebastian', role: 'Marketing Lead', image: '/team/alex-sebastian.jpg' },
  { name: 'Vishnu Manoj', role: 'Senior Developer', image: '/team/vishnu-manoj.jpg' },
  { name: 'Jeffrey Jaison', role: 'Operational Manager', image: '/team/jeffrey-jaison.jpg' },
]

export function CareersClient() {
  const root = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      gsap.registerPlugin(ScrollTrigger)
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // the work strip slides left as the page scrolls past it
        const strip = root.current!.querySelector<HTMLElement>('.cr-strip-in')
        if (strip) {
          gsap.fromTo(
            strip,
            { x: () => window.innerWidth * 0.04 },
            {
              x: () => -(strip.scrollWidth - window.innerWidth) * 0.7,
              ease: 'none',
              scrollTrigger: { trigger: '.cr-strip', start: 'top bottom', end: 'bottom top', scrub: 0.6, invalidateOnRefresh: true },
            },
          )
        }
        // founders' squares drift at two speeds
        gsap.utils.toArray<HTMLElement>('.cr-mosaic figure').forEach((f, i) => {
          gsap.fromTo(f, { y: i % 2 ? 90 : 30 }, { y: i % 2 ? 10 : -20, ease: 'none', scrollTrigger: { trigger: '.cr-mosaic', start: 'top bottom', end: 'bottom top', scrub: true } })
        })
        // the stack words rise one after another
        gsap.from('.cr-stack span, .cr-stack i', {
          yPercent: 60,
          opacity: 0,
          duration: 1.1,
          ease: 'expo.out',
          stagger: 0.05,
          scrollTrigger: { trigger: '.cr-stack', start: 'top 85%', once: true },
        })
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  return (
    <div ref={root}>
      <PageHead
        id="careers-hero-title"
        eyebrow="Careers, we're hiring"
        title={
          <>
            Join our team. <em>Build what businesses run on.</em>
          </>
        }
        lede="Software jobs in Thrissur, Kerala and remote: frontend, full-stack, mobile, design and marketing roles on a modern Next.js and TypeScript stack."
        actions={
          <>
            <SmartLink className="btn btn-pri" href="#positions">
              View open positions <ArrowIcon />
            </SmartLink>
            <SmartLink className="btn btn-line" href="/portfolio">
              See our work
            </SmartLink>
          </>
        }
      >
        <div className="cr-strip" aria-label="Recent client work by the team">
          <div className="cr-strip-in">
            {SHOTS.map((k) => {
              const w = workByKey(k)
              return (
                <figure className="cr-shot" key={k}>
                  <div className="pic">
                    <Image src={`/home/work/${k}-s.jpg`} alt={`${w.name} website in a studio shot`} fill sizes="(max-width: 760px) 72vw, 30vw" />
                  </div>
                  <figcaption>
                    <b>{w.name}</b>
                    <span>{w.label}</span>
                  </figcaption>
                </figure>
              )
            })}
          </div>
        </div>
        <div className="wrap" style={{ marginTop: 'clamp(40px,4vw,64px)' }}>
          <div className="istats rv">
            <div>
              <b>{jobs.length}</b>
              <span>Open roles right now</span>
            </div>
            <div>
              <b>13</b>
              <span>Client projects live in India and the UAE</span>
            </div>
            <div>
              <b>2</b>
              <span>Products of our own, CaterFlow and NeemChat</span>
            </div>
            <div>
              <b>2024</b>
              <span>The year the studio opened in Kerala</span>
            </div>
          </div>
        </div>
      </PageHead>

      <section className="blk" aria-labelledby="careers-life-title" data-testid="careers-life-section">
        <div className="wrap cr-life">
          <div className="txt">
            <p className="eyebrow">Life at Invenex</p>
            <h2 id="careers-life-title">A small team that does meaningful work.</h2>
            <p>
              We&apos;re a small, focused team that believes in doing meaningful work. With remote team members, we combine the best of in-person collaboration
              with the flexibility of remote work.
            </p>
            <p>Our culture is built on trust, ownership, and continuous learning. We ship fast, learn from our users, and iterate quickly.</p>
            <div className="tags">
              <span>Remote-friendly</span>
              <span>Modern stack</span>
              <span>Growth culture</span>
            </div>
          </div>
          <div>
            <div className="cr-mosaic">
              {FOUNDERS.map((m) => (
                <figure key={m.name}>
                  <div className="ph-img">
                    <Image src={m.image} alt={`${m.name}, ${m.role} at Invenex Solutions`} fill sizes="(max-width: 900px) 50vw, 25vw" />
                  </div>
                  <figcaption>
                    <b>{m.name}</b>
                    {m.role}
                  </figcaption>
                </figure>
              ))}
            </div>
            <p className="cr-cap">The four founders run every project themselves, so you work with them directly.</p>
          </div>
        </div>
      </section>

      <section className="blk" id="benefits" aria-labelledby="careers-benefits-title" data-testid="careers-benefits-section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="ph">
            <div>
              <p className="eyebrow">Why join us</p>
              <h2 className="disp" id="careers-benefits-title">
                What you get working here.
              </h2>
            </div>
            <p className="lede">Competitive benefits and a culture that supports your growth.</p>
          </div>
          <div className="icards">
            {BENEFITS.map((b, i) => (
              <article className="icard rv" key={b.title} data-testid="benefit-card">
                <span className="n">0{i + 1}</span>
                <h3>{b.title}</h3>
                <p>{b.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="blk" aria-labelledby="careers-tech-title" data-testid="careers-tech-section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="ph">
            <div>
              <p className="eyebrow">Our tech stack</p>
              <h2 className="disp" id="careers-tech-title">
                The tools you will use every day.
              </h2>
            </div>
            <p className="lede">Modern, industry-leading tools on every project.</p>
          </div>
          <p className="cr-stack">
            {TECH.map((t) => (
              <span key={t}>{t}</span>
            ))}
            <i aria-hidden="true">+</i>
          </p>
        </div>
      </section>

      <section className="blk" id="positions" aria-labelledby="careers-positions-title" data-testid="careers-positions-section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="ph">
            <div>
              <p className="eyebrow">Open positions</p>
              <h2 className="disp" id="careers-positions-title">
                Find your next role.
              </h2>
            </div>
            <p className="lede">Pick a role to read the full ad and apply online in a few minutes.</p>
          </div>
          <JobRows jobs={jobs} />

          <div className="cr-ask rv">
            <div>
              <h2>
                Don&apos;t see <em>your role?</em>
              </h2>
            </div>
            <div>
              <p>We&apos;re always looking for talented people. Send us your resume and we&apos;ll keep you in mind.</p>
              <div className="act">
                <SmartLink className="btn btn-wh" href="/contact">
                  Send your resume <ArrowIcon />
                </SmartLink>
                <SmartLink className="btn btn-line" href="/portfolio">
                  View our work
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
