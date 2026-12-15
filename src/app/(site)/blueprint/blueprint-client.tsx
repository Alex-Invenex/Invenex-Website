'use client'

import type { ReactNode } from 'react'
import { PageHead } from '@/components/v2/page/page-head'
import { Statement } from '@/components/v2/home/statement'
import { ContactSky } from '@/components/v2/home/contact-sky'
import { SmartLink } from '@/components/v2/smart-link'
import { ArrowIcon, OutIcon } from '@/components/v2/icons'
import { Price } from '@/components/pricing/price'
import { BLUEPRINT } from '@/lib/pricing'
import { razorpayBlueprintUrl } from '@/lib/site-config'

/*
 * The Blueprint (Dec 2026 redesign): the paid diagnostic, on white. The head
 * with the price and the terms in a stat row, why a free quote is a guess (the
 * lit-word band), what you get, the three guarantees, and the threshold notice
 * with the one way to start. The price is always <Price>, in the currency the
 * server picked (see page.tsx). Styles: v2-products.css (.bp-*).
 */

/**
 * Verbatim from `02-COPY-DECK.md` §2 "What you get — list". Deliberately NOT
 * `BLUEPRINT.deliverables` (that's a paraphrase for internal/other-page use).
 */
const WHAT_YOU_GET = [
  '90-minute working session with two founders. A working session, not a sales call.',
  'Written technical architecture — stack, integrations, data model, hosting',
  'Competitor teardown: three named competitors, what they do better, where the gap is',
  'Your scope broken into phases, with a fixed price against each',
  'A 12-month roadmap you can execute with anyone',
  'Delivered as a PDF with your logo on it',
]

/** The three guarantees, keyed to their verbatim copy-deck lead-ins. */
const GUARANTEES: { lead: string; body: ReactNode }[] = [
  {
    lead: 'Credited in full.',
    body: (
      <>
        Build with us within 30 days and the <Price amount={BLUEPRINT.price} /> comes straight off the price.
      </>
    ),
  },
  {
    lead: 'Refundable.',
    body: "If you don't think it was worth it, tell us and we'll refund it — and you keep the document.",
  },
  {
    lead: 'Yours to keep.',
    body: 'No lock-in, no strings, no obligation to work with us.',
  },
]

/** The one way to start: the Razorpay link when it is configured, the contact form otherwise. */
function StartLink({ className, children }: { className: string; children: ReactNode }) {
  if (razorpayBlueprintUrl) {
    return (
      <a href={razorpayBlueprintUrl} target="_blank" rel="noopener noreferrer" className={className}>
        {children}
        <OutIcon />
      </a>
    )
  }
  return (
    <SmartLink href="/contact?intent=blueprint" className={className}>
      {children}
      <ArrowIcon />
    </SmartLink>
  )
}

export function BlueprintClient() {
  return (
    <>
      <PageHead
        id="blueprint-hero-title"
        eyebrow="The Blueprint"
        title={
          <>
            Before we build you anything, <em>we&rsquo;ll tell you exactly what to build.</em>
          </>
        }
        lede={
          <>
            The InveneX Blueprint: <Price amount={BLUEPRINT.price} className="pc-strong" />, delivered in a week, and yours to keep whether you hire us or not.
          </>
        }
        actions={
          <>
            {/* The page keeps exactly one "Start my Blueprint" button (copy deck), at the end beside the threshold notice. */}
            <a className="btn btn-pri" href="#what-you-get">
              See what you get <ArrowIcon />
            </a>
            <SmartLink className="btn btn-line" href="/pricing">
              See the published prices
            </SmartLink>
          </>
        }
      >
        <div className="wrap">
          <div className="istats bp-stats rv">
            <div>
              <b>
                <Price amount={BLUEPRINT.price} />
              </b>
              <span>One fixed fee, credited in full if you build with us within 30 days</span>
            </div>
            <div>
              <b>90 min</b>
              <span>A working session with two founders, not a sales call</span>
            </div>
            <div>
              <b>{BLUEPRINT.timeline.split(' ')[0]}</b>
              <span>Working days from the session to the written document in your hands</span>
            </div>
            <div>
              <b>3</b>
              <span>Named competitors torn down: what they do better, where the gap is</span>
            </div>
          </div>
        </div>
      </PageHead>

      {/* Why the Blueprint exists: copy deck §2, verbatim. */}
      <Statement
        title="Why the Blueprint exists"
        text="A free quote is a guess. We don’t know your systems, your margins, or what your competitors are doing — so any number we give you on a first call is theatre. Confident theatre, but theatre."
        highlight={['guess', 'theatre']}
        facts={[]}
      />

      <section className="blk bp-sec" id="what-you-get" aria-labelledby="bp-get">
        <div className="wrap">
          <div className="bp-why">
            <p className="rv">
              So we replaced it. You get a 90-minute working session with two of our founders, then a written document: the technical architecture, a teardown of
              three named competitors, your scope broken into phases, and a fixed price against each phase.
            </p>
            <p className="rv">
              It&rsquo;s yours. You can build it with us, with someone else, or on your own — and we&rsquo;d have no complaint.
            </p>
          </div>

          <div className="ph">
            <div>
              <p className="eyebrow">The document</p>
              <h2 className="disp" id="bp-get">
                What you get
              </h2>
            </div>
            <p className="lede">
              {BLUEPRINT.timeline} from the session to the document, about eight founder-hours of work, delivered as a PDF.
            </p>
          </div>
          <ol className="bp-list">
            {WHAT_YOU_GET.map((item, i) => (
              <li key={item} className="rv">
                <span className="n">0{i + 1}</span>
                <p>{item}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Guarantees: displayed prominently, nothing else competes here */}
      <section className="blk bp-sec" aria-labelledby="blueprint-guarantees">
        <div className="wrap">
          <div className="ph">
            <div>
              <p className="eyebrow">No risk on your side</p>
              <h2 className="disp" id="blueprint-guarantees">
                The three guarantees
              </h2>
            </div>
          </div>
          <div className="icards c3 bp-g">
            {GUARANTEES.map((g, i) => (
              <article className={'icard rv' + (i === 0 ? ' ink' : '')} key={g.lead}>
                <span className="n">0{i + 1}</span>
                <h3>{g.lead}</h3>
                <p>{g.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Threshold notice + the one primary CTA */}
      <section className="blk bp-sec bp-last" aria-labelledby="blueprint-cta">
        <div className="wrap">
          <div className="bp-cta rv">
            <div className="bp-cta-t">
              <p className="pc-when">Ready when you are</p>
              <h2 className="disp" id="blueprint-cta">
                Start your Blueprint
              </h2>
              <p className="bp-th">
                The Blueprint is for projects above <Price amount={BLUEPRINT.threshold} className="bp-w" />. If you&rsquo;re looking for something smaller, you
                don&rsquo;t need it — the prices are published and you can just book.
              </p>
            </div>
            <div className="bp-cta-b">
              <p className="bp-price">
                <Price amount={BLUEPRINT.price} animate />
              </p>
              <p className="bp-terms">{BLUEPRINT.timeline} · credited in full within 30 days · refundable</p>
              <StartLink className="btn btn-wh">
                Start my Blueprint — <Price amount={BLUEPRINT.price} />
              </StartLink>
              <p className="bp-alt">
                Already know the scope?{' '}
                <SmartLink href="/pricing" className="bp-ul">
                  See the published prices
                </SmartLink>
                .
              </p>
            </div>
          </div>
        </div>
      </section>

      <ContactSky />
    </>
  )
}
