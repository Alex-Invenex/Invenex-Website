'use client'

import Image from 'next/image'
import { PageHead } from '@/components/v2/page/page-head'
import { Statement } from '@/components/v2/home/statement'
import { ContactSky } from '@/components/v2/home/contact-sky'
import { SmartLink } from '@/components/v2/smart-link'
import { ArrowIcon } from '@/components/v2/icons'
import { ShareButtons } from '@/components/ui/share-buttons'
import { ParallaxPic } from '@/components/v2/services/parallax-pic'
import { TierCards, FirstPrice } from '@/components/v2/services/rates'
import { ServiceProcess } from '@/components/v2/services/service-process'
import { SERVICES, SERVICE_PICS, serviceBySlug, type ServiceSlug } from '@/components/v2/services/service-data'
import { GOOGLE_REVIEWS, GOOGLE_RATING, workByKey } from '@/lib/v2/home-data'
import { caseByKey } from '@/lib/v2/work-data'

/*
 * A service page (Dec 2026 redesign). Head with a back link and the studio
 * shot of a project that really is this kind of job; the description as the
 * lit-word ink band; what is included; the plans and prices; the stack; the
 * five-stage process; more fitting work (or, for social media, the Google
 * reviews that speak about our marketing); the other services; the sky.
 */

/* Google reviews (word for word) that talk about our marketing work. */
const MARKETING_REVIEWS = GOOGLE_REVIEWS.filter((r) => r.name === 'Rahul Nair' || r.name === 'Sanish Jose')

interface ServiceDetailClientProps {
  service: {
    slug: string
    title: string
    description: string
    longDescription: string
    features: string[]
    technologies: string[]
  }
}

function Head({ service, slug }: { service: ServiceDetailClientProps['service']; slug: ServiceSlug }) {
  const words = service.title.split(' ')
  const last = words.pop()
  const pics = SERVICE_PICS[slug].head
  const meta = serviceBySlug(slug)
  return (
    <div className="sv-head" data-testid="service-hero">
      <PageHead
        id="service-hero-heading"
        back={{ href: '/services', label: 'All services' }}
        eyebrow={meta ? `${meta.num} · ${meta.sub}` : 'Services'}
        title={
          <>
            {words.join(' ')} <em>{last}</em>
          </>
        }
        lede={service.description}
        actions={
          <>
            <a className="btn btn-pri" href="#contact">
              Start a project <ArrowIcon />
            </a>
            <a className="btn btn-line" href="#pricing">
              See the prices
            </a>
          </>
        }
      >
        {pics.length > 0 && (
          <div className={'sv-hpics' + (pics.length > 1 ? ' duo' : '')}>
            {pics.map((p, i) => (
              <figure key={p.src}>
                <ParallaxPic pic={p} className="sv-hpic" sizes={pics.length > 1 ? '(max-width: 760px) 100vw, 50vw' : '100vw'} priority={i === 0} reveal={false} />
                {p.name && (
                  <figcaption>
                    {p.href ? (
                      <SmartLink href={p.href}>
                        <b>{p.name}</b> <span>{p.label}</span> <ArrowIcon />
                      </SmartLink>
                    ) : (
                      <>
                        <b>{p.name}</b> <span>{p.label}</span>
                      </>
                    )}
                  </figcaption>
                )}
              </figure>
            ))}
          </div>
        )}
        <div className="wrap sv-share">
          <ShareButtons title={`${service.title} - Invenex Solutions`} />
        </div>
      </PageHead>
    </div>
  )
}

export function ServiceDetailClient({ service }: ServiceDetailClientProps) {
  const slug = service.slug as ServiceSlug
  const meta = serviceBySlug(slug)
  const work = SERVICE_PICS[slug].work
  const text = service.longDescription.replace(/\s+/g, ' ').trim()
  const others = SERVICES.filter((s) => s.slug !== slug)

  return (
    <>
      <Head service={service} slug={slug} />

      <div className="sv-desc" data-testid="service-description">
        <Statement title={`About ${service.title}`} text={text} highlight={meta?.highlight ?? []} facts={[]} />
      </div>

      <section className="blk" aria-labelledby="features-heading">
        <div className="wrap">
          <div className="ph">
            <div>
              <p className="eyebrow">What is included</p>
              <h2 className="disp" id="features-heading">
                What we offer.
              </h2>
            </div>
            <p className="lede">The work that goes into every {service.title.toLowerCase()} project we take on.</p>
          </div>
          <ol className="sv-feat">
            {service.features.map((f, i) => (
              <li className="rv" key={f} data-testid="feature-card">
                <span className="n">{String(i + 1).padStart(2, '0')}</span>
                <span className="t">{f}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="blk sv-price" id="pricing" aria-labelledby="pricing-heading" data-testid="service-pricing" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="ph">
            <div>
              <p className="eyebrow">Prices</p>
              <h2 className="disp" id="pricing-heading">
                What it costs.
              </h2>
            </div>
            <p className="lede">Every price comes from the same sheet everyone else sees. No quote call needed.</p>
          </div>
          <TierCards slug={slug} />
        </div>
      </section>

      <section className="blk" aria-labelledby="tech-heading" style={{ paddingTop: 0 }}>
        <div className="wrap sv-techrow">
          <div className="ph">
            <div>
              <p className="eyebrow">Tech stack</p>
              <h2 className="disp" id="tech-heading">
                Technologies we use.
              </h2>
            </div>
          </div>
          <div className="tags sv-tags rv">
            {service.technologies.map((t) => (
              <span key={t} data-testid="tech-badge">
                {t}
              </span>
            ))}
          </div>
        </div>
      </section>

      <ServiceProcess testId="service-process" lede="How a project like this runs, and the time each stage usually takes." />

      {work.length > 0 && (
        <section className="blk" aria-labelledby="portfolio-heading" data-testid="service-portfolio" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <div className="ph">
              <div>
                <p className="eyebrow">Selected work</p>
                <h2 className="disp" id="portfolio-heading">
                  Our {service.title} work.
                </h2>
              </div>
              <SmartLink className="btn btn-line" href="/portfolio">
                View full portfolio
              </SmartLink>
            </div>
            <div className={'sv-work' + (work.length === 3 ? ' c3' : '')}>
              {work.map((k) => {
                const w = workByKey(k)
                return (
                  <SmartLink className="sv-wc rv" href={`/portfolio/${caseByKey(k).slug}`} key={k}>
                    <div className="pic">
                      <Image src={`/home/work/${k}.jpg`} alt={`${w.name} on a device in a studio shot`} width={1600} height={1000} sizes="(max-width: 760px) 100vw, (max-width: 1100px) 50vw, 45vw" />
                    </div>
                    <div className="cp">
                      <div>
                        <b>{w.name}</b>
                        <span>{w.what}</span>
                      </div>
                      <i className="go">
                        <ArrowIcon />
                      </i>
                    </div>
                  </SmartLink>
                )
              })}
            </div>
          </div>
        </section>
      )}

      {slug === 'social-media' && (
        <section className="blk" aria-labelledby="reviews-heading" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <div className="ph">
              <div>
                <p className="eyebrow">From our Google reviews</p>
                <h2 className="disp" id="reviews-heading">
                  What clients say about our marketing.
                </h2>
              </div>
              <a className="btn btn-line" href={GOOGLE_RATING.url} target="_blank" rel="noopener noreferrer">
                All {GOOGLE_RATING.count} reviews on Google
              </a>
            </div>
            <div className="sv-rvw">
              {MARKETING_REVIEWS.map((r) => (
                <figure className="vq rv" key={r.name}>
                  <blockquote>{'“' + r.text + '”'}</blockquote>
                  <figcaption>
                    <b>{r.name}</b>
                    <span>Google review, five stars</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="blk" aria-labelledby="more-heading" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="ph">
            <div>
              <p className="eyebrow">Other services</p>
              <h2 className="disp" id="more-heading">
                What else we build.
              </h2>
            </div>
            <div className="sv-acts">
              {work.length === 0 && (
                <SmartLink className="btn btn-line" href="/portfolio">
                  View full portfolio
                </SmartLink>
              )}
              <SmartLink className="btn btn-line" href="/services">
                All services
              </SmartLink>
            </div>
          </div>
          <ul className="sv-more">
            {others.map((s) => (
              <li className="rv" key={s.slug}>
                <SmartLink href={`/services/${s.slug}`}>
                  <span className="n">{s.num}</span>
                  <b>{s.title}</b>
                  <span className="p">
                    <FirstPrice slug={s.slug} />
                  </span>
                  <i className="go">
                    <ArrowIcon />
                  </i>
                </SmartLink>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <ContactSky />
    </>
  )
}
