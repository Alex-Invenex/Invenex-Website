'use client'

import type { ReactNode } from 'react'
import { PageHead } from '@/components/v2/page/page-head'
import { ContactSky } from '@/components/v2/home/contact-sky'
import { SmartLink } from '@/components/v2/smart-link'
import { ArrowIcon } from '@/components/v2/icons'
import { CheckMark } from '@/components/v2/products/marks'
import { CurrencyToggle } from '@/components/pricing/currency-toggle'
import { TierLadder } from '@/components/pricing/tier-ladder'
import { CarePlanRow } from '@/components/pricing/care-plan-row'
import { CostOfDelayCalculator } from '@/components/pricing/cost-of-delay-calculator'
import { NotForYou } from '@/components/pricing/not-for-you'
import { RateCard } from '@/components/pricing/rate-card'
import { PricingSectionNav, type PricingSection } from '@/components/pricing/section-nav'
import { SlotCounter } from '@/components/pricing/slot-counter'
import { PricingFaq } from '@/components/pricing/pricing-faq'
import { Price } from '@/components/pricing/price'
import { useCurrency } from '@/components/providers/currency-provider'
import { formatPrice } from '@/lib/format-price'
import {
  AD_SPEND_DISCLOSURE,
  APP_CARE,
  APP_TIERS,
  BLUEPRINT,
  CARE_PLANS_ANNUAL_PREPAY_NOTE,
  ECOM_TIERS,
  MIN_AD_SPEND,
  minAdSpendNote,
  MOMENTUM_INCLUDED_IN_GROWTH,
  MOMENTUM_INCLUDED_IN_PLATFORM,
  OUT_OF_SCOPE_RATE,
  RETAINERS,
  STRATEGY,
} from '@/lib/pricing'

/*
 * Pricing (Dec 2026 redesign). Every published price, on white: the page
 * head, then a sticky bar with the section map and the currency switch, the
 * five build tiers (Growth in ink), the cost-of-delay calculator, the care
 * plans, every other service as a price list, the Blueprint, who we are not
 * for, and the FAQ. All prices come from lib/pricing through <Price>, in the
 * currency the server picked (see page.tsx). Styles: v2-products.css (.pc-*).
 */

const appBuilds = APP_TIERS.filter((tier) => tier.id !== APP_CARE.id)

const carePlanNotes = [MOMENTUM_INCLUDED_IN_GROWTH, MOMENTUM_INCLUDED_IN_PLATFORM, CARE_PLANS_ANNUAL_PREPAY_NOTE]

const SECTIONS: PricingSection[] = [
  { id: 'builds', label: 'Builds' },
  { id: 'calculator', label: 'Calculator' },
  { id: 'care-plans', label: 'Care plans' },
  { id: 'apps-commerce', label: 'Apps & commerce' },
  { id: 'blueprint', label: 'Blueprint' },
  { id: 'faq', label: 'FAQ' },
]

/** The shared heading row: eyebrow, a two-tone h2 and a lede to the right. */
function Head({ id, eyebrow, title, soft, lede }: { id: string; eyebrow: string; title: string; soft?: string; lede?: ReactNode }) {
  return (
    <div className="ph">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2 className="disp" id={id}>
          {title}
          {soft && <span className="pc-soft"> {soft}</span>}
        </h2>
      </div>
      {lede && <p className="lede">{lede}</p>}
    </div>
  )
}

/**
 * The ad-spend disclosure, said before anyone signs: the fixed sentence from
 * `lib/pricing.ts` plus the minimum useful spend in the visitor's own
 * currency. A rupee figure here would undo the point of the whole page for
 * clients who are not paying in rupees.
 */
function AdSpendDisclosure({ className }: { className?: string }) {
  const { currency } = useCurrency()
  return (
    <p className={className}>
      {AD_SPEND_DISCLOSURE} {minAdSpendNote(formatPrice(MIN_AD_SPEND[currency], currency))}
    </p>
  )
}

/** A group inside the "everything else" sheet: title and one line on the left, the price list on the right. */
function RateGroup({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return (
    <div className="pc-group">
      <div className="pc-group-h">
        <h3>{title}</h3>
        <p>{intro}</p>
      </div>
      <div className="pc-group-b">{children}</div>
    </div>
  )
}

export function PricingClient() {
  return (
    <>
      <PageHead
        id="pricing-hero-title"
        eyebrow="Pricing"
        title={
          <>
            Our prices. <em>All of them.</em>
          </>
        }
        lede="Most agencies hide their pricing so you have to call and find out. We’d rather you decided in eleven seconds than in a forty-minute meeting. These are the same prices every client sees."
        actions={
          <>
            <SmartLink className="btn btn-pri" href="/contact">
              Book a 15-min fit call <ArrowIcon />
            </SmartLink>
            <SmartLink className="btn btn-line" href="/blueprint">
              Start with a Blueprint
            </SmartLink>
          </>
        }
      />

      {/* The bar must be a direct child of the box that holds every section,
          or it stops sticking at the end of the first one. */}
      <div className="pc-body">
        <PricingSectionNav sections={SECTIONS}>
          <CurrencyToggle />
        </PricingSectionNav>

        <BuildTiers />
        <CostOfDelay />
        <CarePlans />
        <OtherServices />
        <BlueprintBlock />
        <NotForYouSection />
        <FaqSection />
      </div>

      <ContactSky />
    </>
  )
}

/* ─── 1. Build tiers ───────────────────────────────────── */

function BuildTiers() {
  return (
    <section id="builds" className="blk pc-sec pc-first" aria-labelledby="build-tiers-title">
      <div className="wrap">
        <Head
          id="build-tiers-title"
          eyebrow="Websites & platforms"
          title="Five fixed tiers,"
          soft="cheapest to largest."
          lede="Every tier is a fixed price for a fixed scope. What moves between them is what gets built, not the number."
        />

        {/* Ladder order, Launchpad → Platform Scale, on every viewport, with
            Growth the only badged card. */}
        <TierLadder />

        <div className="pc-terms rv">
          <p>
            Every price above is fixed. What moves is scope, not the number. If a tier is more than you need, take the one below it. We&rsquo;d rather build you the
            right smaller thing than the wrong bigger one.
          </p>
          <p>
            <b>Work outside the agreed scope:</b> <Price amount={OUT_OF_SCOPE_RATE.hourly} suffix=" an hour" className="pc-strong" />, minimum{' '}
            {OUT_OF_SCOPE_RATE.minimumHours} hours. {OUT_OF_SCOPE_RATE.note}
          </p>
        </div>
      </div>
    </section>
  )
}

/* ─── 2. Cost of delay ─────────────────────────────────── */

function CostOfDelay() {
  return (
    <section id="calculator" className="blk pc-sec" aria-labelledby="cost-of-delay-title">
      <div className="wrap">
        <Head
          id="cost-of-delay-title"
          eyebrow="Cost of delay"
          title="Before you compare prices,"
          soft="price the waiting."
          lede="A site that converts below the benchmark costs money every month it stays up. Put your own numbers in."
        />
        <CostOfDelayCalculator className="rv" />
      </div>
    </section>
  )
}

/* ─── 3. Care plans ────────────────────────────────────── */

function CarePlans() {
  return (
    <section id="care-plans" className="blk pc-sec" aria-labelledby="care-plans-title">
      <div className="wrap">
        <Head
          id="care-plans-title"
          eyebrow="After launch"
          title="Monthly"
          soft="Care Plans."
          lede="A site is not finished on launch day. These are the three ways we keep one working, published at the same fixed prices."
        />

        <CarePlanRow />

        <ul className="pc-notes rv">
          {carePlanNotes.map((note) => (
            <li key={note}>
              <CheckMark />
              <span>{note}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* ─── 4. Other services ────────────────────────────────── */

function OtherServices() {
  return (
    <section id="apps-commerce" className="blk pc-sec" aria-labelledby="other-services-title">
      <div className="wrap">
        <Head
          id="other-services-title"
          eyebrow="Everything else"
          title="Apps, stores, strategy, retainers."
          soft="All priced too."
          lede="The service lines that used to be quoted case by case now have published prices, on the same terms as the build tiers."
        />

        <RateGroup title="Mobile apps" intro="Priced by how the app is built, not by screen count. Cross-platform and native both include store submission.">
          <div className="pc-rates rv">
            {appBuilds.map((tier) => (
              <RateCard
                key={tier.id}
                name={tier.name}
                eyebrow={tier.timeline}
                detail={tier.includesStoreSubmission ? 'App Store + Play Store submission included' : 'Installable on any device, no store submission'}
                price={tier.price}
              />
            ))}
          </div>

          {/* App Care: mandatory, and said plainly. */}
          <div className="pc-must rv">
            <div className="pc-must-top">
              <span className="pc-badge">Mandatory</span>
              <p className="pc-must-p">
                <span className="pc-when">{APP_CARE.name}</span>
                <Price amount={APP_CARE.price} suffix="/mo" animate />
              </p>
            </div>
            <h4>Why App Care isn&rsquo;t optional</h4>
            <div className="pc-must-cols">
              <p>
                An app isn&rsquo;t a purchase. It&rsquo;s a subscription with a large first payment. Apple and Google force SDK and OS-version changes roughly
                twice a year, whether you want them or not, and an app that stops being updated eventually stops being downloadable.
              </p>
              <p>
                App Care isn&rsquo;t an upsell. It&rsquo;s the cost of your app continuing to exist. We&rsquo;d rather tell you that now than three months after
                launch.
              </p>
            </div>
          </div>
        </RateGroup>

        <RateGroup title="E-Commerce" intro="Priced by catalogue size, not page count. A 3,000-SKU store and a 15-page brochure site are not the same work.">
          <div className="pc-rates rv">
            {ECOM_TIERS.map((tier) => (
              <RateCard key={tier.id} name={tier.name} eyebrow={tier.timeline} chips={tier.scope} price={tier.price} />
            ))}
          </div>
        </RateGroup>

        <RateGroup title="Digital strategy" intro="Advice on its own, for when the build question is not the first question.">
          <div className="pc-rates rv">
            <RateCard
              name={STRATEGY.sprint.name}
              eyebrow={STRATEGY.sprint.timeline}
              detail="Research, competitor teardown, a costed roadmap you can execute with anyone."
              price={STRATEGY.sprint.price}
            />
            <RateCard
              name={STRATEGY.advisory.name}
              eyebrow={`Minimum ${STRATEGY.advisory.minimumMonths} months`}
              detail="A founder in your corner, monthly."
              price={STRATEGY.advisory.price}
              suffix="/mo"
            />
          </div>
        </RateGroup>

        <RateGroup title="Social retainers" intro="Monthly, cancellable, and separate from any build.">
          <div className="pc-rates rv">
            {RETAINERS.map((retainer) => (
              <RateCard key={retainer.id} name={retainer.name} eyebrow="Per month" chips={retainer.scope} price={retainer.price} suffix="/mo" />
            ))}
          </div>
          <AdSpendDisclosure className="pc-fine rv" />
        </RateGroup>
      </div>
    </section>
  )
}

/* ─── 5. Blueprint ─────────────────────────────────────── */

function BlueprintBlock() {
  return (
    <section id="blueprint" className="blk pc-sec" aria-labelledby="blueprint-title">
      <div className="wrap">
        <div className="pc-bp">
          <div className="pc-bp-t">
            <p className="eyebrow">The Blueprint</p>
            <h2 className="disp" id="blueprint-title">
              Before we build you anything, <span className="pc-soft">we&rsquo;ll tell you exactly what to build.</span>
            </h2>
            <p className="pc-bp-l">
              A free quote is a guess. So we replaced it with a paid diagnostic: a 90-minute working session with two founders, then a written architecture, a
              teardown of three named competitors, and your scope broken into phases with a fixed price against each.
            </p>
          </div>

          <div className="pc-bp-card rv">
            <p className="pc-when">One fixed fee</p>
            <p className="pc-bp-price">
              <Price amount={BLUEPRINT.price} animate />
            </p>
            <p className="pc-bp-terms">
              {BLUEPRINT.timeline} · credited in full against any build started within 30 days · refundable, and the document is yours either way
            </p>
            <p className="pc-bp-th">
              The Blueprint is for projects above <Price amount={BLUEPRINT.threshold} className="pc-strong" />. If you&rsquo;re looking for something smaller,
              you don&rsquo;t need it: the prices are published and you can just book.
            </p>
            <SmartLink href="/blueprint" className="btn btn-wh">
              Read about the Blueprint <ArrowIcon />
            </SmartLink>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ─── 6. Not for you ───────────────────────────────────── */

function NotForYouSection() {
  return (
    <section className="blk pc-sec" aria-labelledby="not-for-you-title">
      <div className="wrap">
        <NotForYou headingId="not-for-you-title" />
      </div>
    </section>
  )
}

/* ─── 7. Slots + FAQ ───────────────────────────────────── */

function FaqSection() {
  return (
    <section id="faq" className="blk pc-sec" aria-labelledby="faq-title">
      <div className="wrap pc-faqgrid">
        {/* Sticks while the answers are being opened, so the two ways out of
            the page are never scrolled away from. */}
        <div className="pc-faqside">
          {/* Renders nothing while the slot count is unknown (site-config). */}
          <SlotCounter />
          <div className="ph">
            <div>
              <p className="eyebrow">Questions &amp; next steps</p>
              <h2 className="disp" id="faq-title">
                Pricing FAQ
              </h2>
            </div>
          </div>
          <div className="pc-faqact">
            <SmartLink href="/contact" className="btn btn-pri">
              Book a 15-min fit call <ArrowIcon />
            </SmartLink>
            <SmartLink href="/blueprint" className="btn btn-line">
              Start with a Blueprint
            </SmartLink>
          </div>
        </div>

        <PricingFaq />
      </div>
    </section>
  )
}
