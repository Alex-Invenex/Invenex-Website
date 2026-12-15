'use client'

import Image from 'next/image'
import { PageHead } from '@/components/v2/page/page-head'
import { StudioFan } from '@/components/v2/page/studio-fan'
import { Statement } from '@/components/v2/home/statement'
import { WorkRows } from '@/components/v2/home/work-rows'
import { ContactSky } from '@/components/v2/home/contact-sky'
import { SmartLink } from '@/components/v2/smart-link'
import { ArrowIcon } from '@/components/v2/icons'

/*
 * About (Dec 2026 redesign). The head and a row of plain facts, the story as
 * the lit-word ink band, four values, the founders, the moving work rows and
 * the sky contact block. Facts match the homepage: 16 live client projects,
 * India and the UAE, CaterFlow and NeemChat as our own products.
 */

const STATS = [
  { b: '2024', span: 'The year the studio opened in Kerala' },
  { b: '16', span: 'Client projects live in India and the UAE' },
  { b: '2', span: 'Products of our own, CaterFlow and NeemChat' },
  { b: '4', span: 'Founders, all of them on client work' },
]

const VALUES = [
  { title: 'We publish our prices', text: 'Every price is on the site. No quote calls, no haggling.' },
  { title: 'We run our own software', text: 'CaterFlow and NeemChat are ours, so we make the expensive mistakes at our own cost first.' },
  { title: 'We say no', text: "If we are not the right fit, we will tell you and point you to someone who is." },
  { title: 'We stay after launch', text: 'Support, fixes and steady improvements, for as long as the site or app is yours.' },
]

const TEAM = [
  { name: 'Lijo Varghese', role: 'Founder & Mentor', image: '/team/lijo-varghese.jpg', linkedin: 'https://www.linkedin.com/in/lijo-varghese-7ab710310/' },
  { name: 'Alex Sebastian', role: 'Founder & Marketing Lead', image: '/team/alex-sebastian.jpg', linkedin: 'https://www.linkedin.com/in/alex-invenex/' },
  { name: 'Vishnu Manoj', role: 'Founder & Senior Developer', image: '/team/vishnu-manoj.jpg', linkedin: 'https://www.linkedin.com/in/vishnu-manoj-invenex/' },
  { name: 'Jeffrey Jaison', role: 'Founder & Operational Manager', image: '/team/jeffrey-jaison.jpg', linkedin: 'https://www.linkedin.com/in/jeffrey-invenex/' },
]

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4V21H3V9.75Zm6.5 0h3.83v1.54h.05c.53-1 1.84-2.06 3.79-2.06 4.05 0 4.8 2.67 4.8 6.13V21h-4v-4.98c0-1.19-.02-2.72-1.66-2.72-1.66 0-1.91 1.3-1.91 2.63V21h-4V9.75Z" />
    </svg>
  )
}

export function AboutClient() {
  return (
    <>
      <PageHead
        eyebrow="About us"
        title={
          <>
            We build software for businesses, <em>and run our own.</em>
          </>
        }
        lede="Invenex Solutions is a software studio in Kerala. Four founders design, build and look after websites, online stores and apps for businesses in India and the UAE."
        actions={
          <>
            <SmartLink className="btn btn-pri" href="/portfolio">
              See our work <ArrowIcon />
            </SmartLink>
            <SmartLink className="btn btn-line" href="/pricing">
              See pricing
            </SmartLink>
          </>
        }
      >
        <StudioFan keys={['ahazz', 'lamirage', 'rootmade', 'belljem', 'alshahama']} />
        <div className="wrap" style={{ marginTop: 'clamp(24px,3vw,48px)' }}>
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

      <Statement
        title="Our story"
        text="Invenex started with one aim: build software that helps businesses grow, and prove it by running software businesses of our own. That is why our clients get people who have already made the expensive mistakes on their own products."
        highlight={['grow', 'own']}
        facts={[]}
      />

      <section className="blk" aria-labelledby="val-t">
        <div className="wrap">
          <div className="ph">
            <div>
              <p className="eyebrow">How we work</p>
              <h2 className="disp" id="val-t">
                Four things we hold to.
              </h2>
            </div>
            <p className="lede">The promises behind every project, written where you can hold us to them.</p>
          </div>
          <div className="icards">
            {VALUES.map((v, i) => (
              <article className="icard rv" key={v.title}>
                <span className="n">0{i + 1}</span>
                <h3>{v.title}</h3>
                <p>{v.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="blk" aria-labelledby="team-t" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="ph">
            <div>
              <p className="eyebrow">The founders</p>
              <h2 className="disp" id="team-t">
                The people you will talk to.
              </h2>
            </div>
            <p className="lede">No account managers in between. The founders run every project themselves.</p>
          </div>
          <div className="team" data-testid="team-grid">
            {TEAM.map((m) => (
              <figure className="tm rv" key={m.name} data-testid="team-member-card">
                <div className="ph-img">
                  <Image src={m.image} alt={`${m.name}, ${m.role} at Invenex Solutions`} fill sizes="(max-width: 760px) 50vw, 25vw" />
                </div>
                <figcaption className="tcap">
                  <div>
                    <b>{m.name}</b>
                    <span>{m.role}</span>
                  </div>
                  <a className="li" href={m.linkedin} target="_blank" rel="noopener noreferrer" aria-label={`${m.name} on LinkedIn`}>
                    <LinkedInIcon />
                  </a>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <WorkRows />
      <ContactSky />
    </>
  )
}
