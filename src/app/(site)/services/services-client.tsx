'use client'

import { PageHead } from '@/components/v2/page/page-head'
import { StudioFan } from '@/components/v2/page/studio-fan'
import { ContactSky } from '@/components/v2/home/contact-sky'
import { SmartLink } from '@/components/v2/smart-link'
import { ArrowIcon } from '@/components/v2/icons'
import { ParallaxPic } from '@/components/v2/services/parallax-pic'
import { RateCard, FirstPrice } from '@/components/v2/services/rates'
import { ServiceProcess } from '@/components/v2/services/service-process'
import { SERVICES, type ServiceMeta } from '@/components/v2/services/service-data'

/*
 * Services (Dec 2026 redesign). The head with a fan of client studio shots and
 * an index of all six services with the plan each one starts at; the four
 * build services as big chapters (studio shot, words, the full price list);
 * the two monthly services; the five-stage process; the stack; the sky
 * contact band. Every price is rendered by <Price> from src/lib/pricing.ts.
 */

const build = SERVICES.filter((s) => s.kind === 'build')
const ongoing = SERVICES.filter((s) => s.kind === 'ongoing')

/* Cut from 16 to 8 on purpose: eight says "we're deliberate". */
const TECH = ['React', 'Next.js', 'TypeScript', 'Node.js', 'PostgreSQL', 'React Native', 'Tailwind CSS', 'Vercel']

function LearnMore({ s, className }: { s: ServiceMeta; className: string }) {
  return (
    <SmartLink className={className} href={`/services/${s.slug}`}>
      Learn more<span className="sr-only"> about {s.title}</span> <ArrowIcon />
    </SmartLink>
  )
}

function Chapter({ s, flip }: { s: ServiceMeta; flip: boolean }) {
  return (
    <article
      className={'sv-ch' + (flip ? ' flip' : '')}
      id={s.slug}
      aria-labelledby={`${s.slug}-t`}
      data-testid="service-block"
      data-service-title={s.title}
    >
      {s.card && (
        <div className="sv-ch-pic">
          <ParallaxPic pic={s.card} sizes="(max-width: 1100px) 100vw, 1000px" />
          <span className="sv-num" aria-hidden="true">
            {s.num}
          </span>
        </div>
      )}
      <div className="sv-ch-body">
        <div className="rv">
          <small>{s.sub}</small>
          <h3 id={`${s.slug}-t`}>{s.title}</h3>
          <p>{s.blurb}</p>
          <div className="tags">
            {s.tags.map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>
        </div>
        <div className="rv">
          <RateCard slug={s.slug} />
        </div>
        <div className="sv-ch-go rv">
          {s.slug === 'platform-development' && (
            <p className="sv-proof">
              We don&apos;t just build platforms, we run two of our own.{' '}
              <SmartLink href="/products">See CaterFlow and NeemChat</SmartLink>
            </p>
          )}
          <LearnMore s={s} className="btn btn-ink" />
        </div>
      </div>
    </article>
  )
}

export function ServicesClient() {
  return (
    <>
      <PageHead
        id="services-hero-heading"
        eyebrow="Services"
        title={
          <>
            What we build, <em>and what it costs.</em>
          </>
        }
        lede="Six things we build, and what each one costs. No quote calls — the prices are on this page."
        actions={
          <>
            <a className="btn btn-pri" href="#contact">
              Start a project <ArrowIcon />
            </a>
            <SmartLink className="btn btn-line" href="/pricing">
              See pricing
            </SmartLink>
          </>
        }
      >
        <StudioFan keys={['sebans', 'rootmade', 'grabtogo', 'ziera', 'aarentacar']} label="Client websites, stores and apps in studio shots" />
        <div className="wrap" style={{ marginTop: 'clamp(24px,3vw,48px)' }}>
          <nav className="sv-jump" aria-label="Jump to a service">
            {SERVICES.map((s) => (
              <a className="rv" href={`#${s.slug}`} key={s.slug}>
                <span className="n">{s.num}</span>
                <b>{s.title}</b>
                <span className="p">
                  <FirstPrice slug={s.slug} />
                </span>
              </a>
            ))}
          </nav>
        </div>
      </PageHead>

      <section className="blk sv-list" aria-labelledby="services-showcase-heading">
        <div className="wrap">
          <div className="ph">
            <div>
              <p className="eyebrow">What we build</p>
              <h2 className="disp" id="services-showcase-heading">
                Four kinds of build, priced in the open.
              </h2>
            </div>
            <p className="lede">The same team designs, builds and looks after each one. Every plan and its price is listed with it.</p>
          </div>
          <div className="sv-chs">
            {build.map((s, i) => (
              <Chapter s={s} flip={i % 2 === 1} key={s.slug} />
            ))}
          </div>
        </div>
      </section>

      <section className="blk" aria-labelledby="ongoing-heading" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="ph">
            <div>
              <p className="eyebrow">Ongoing</p>
              <h2 className="disp" id="ongoing-heading">
                Two services, billed every month.
              </h2>
            </div>
            <p className="lede">Billed monthly, cancel with notice. Not a build.</p>
          </div>
          <div className="sv-on" data-svc-ongoing>
            {ongoing.map((s) => (
              <article
                className="sv-oc rv"
                id={s.slug}
                key={s.slug}
                aria-labelledby={`${s.slug}-t`}
                data-testid="service-block"
                data-service-title={s.title}
                data-svc-ongoing-item
              >
                <div className="top">
                  <span className="n">{s.num}</span>
                  <span className="sv-pill soft">Ongoing</span>
                </div>
                <h3 id={`${s.slug}-t`}>{s.title}</h3>
                <p>{s.blurb}</p>
                <RateCard slug={s.slug} header={false} />
                <LearnMore s={s} className="btn btn-line" />
              </article>
            ))}
          </div>
        </div>
      </section>

      <ServiceProcess />

      <section className="blk sv-tech" aria-labelledby="tech-heading" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="ph">
            <div>
              <p className="eyebrow">Tech stack</p>
              <h2 className="disp" id="tech-heading">
                Technologies we use.
              </h2>
            </div>
            <p className="lede" data-testid="tech-justification">
              We build on Next.js because it&apos;s the fastest route to a site that loads in under two seconds and ranks.
              That&apos;s not a preference: it&apos;s why your Core Web Vitals come back green.
            </p>
          </div>
          <ul className="sv-stack">
            {TECH.map((t, i) => (
              <li className="rv" key={t}>
                <span className="n">{String(i + 1).padStart(2, '0')}</span>
                <b>{t}</b>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <ContactSky />
    </>
  )
}
