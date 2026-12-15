'use client'

import type { ReactNode } from 'react'
import { Price } from '@/components/pricing/price'
import { useCurrency } from '@/components/providers/currency-provider'
import { formatPrice } from '@/lib/format-price'
import { RETAINERS, MIN_AD_SPEND, minAdSpendNote } from '@/lib/pricing'
import { SmartLink } from '../smart-link'
import { ArrowIcon } from '../icons'
import { RATES, type RateItem, type ServiceSlug } from './service-data'

/*
 * Prices for one service, always through <Price> so they arrive in the
 * visitor's currency in the server HTML. RateCard is the compact list on
 * /services; TierCards is the bigger set of plan cards on a service page.
 */

/** The lines that belong with a service's prices: why App Care is required,
 *  the catalogue-size note, the ad-spend disclosure in the visitor's currency. */
export function RateNotes({ slug, long = false }: { slug: ServiceSlug; long?: boolean }) {
  const { currency } = useCurrency()
  const lines: ReactNode[] = []
  if (slug === 'mobile-development')
    lines.push(
      <p key="care">
        An app that stops being updated eventually stops being downloadable.
        {long && <> This isn&apos;t an upsell, it&apos;s the cost of your app continuing to exist.</>}
      </p>,
    )
  if (slug === 'ecommerce') lines.push(<p key="note">Priced by catalogue size, not page count.</p>)
  if (slug === 'social-media')
    lines.push(
      <p key="ads">
        {RETAINERS[0].adSpendNote} {minAdSpendNote(formatPrice(MIN_AD_SPEND[currency], currency))}
      </p>,
    )
  return lines.length ? <>{lines}</> : null
}

const hasNotes = (slug: ServiceSlug) => slug === 'mobile-development' || slug === 'ecommerce' || slug === 'social-media'

function Tags({ item }: { item: RateItem }) {
  return (
    <>
      {item.required && (
        <span data-testid="app-care-required" className="sv-pill req">
          Required
        </span>
      )}
      {item.badge && <span className="sv-pill">{item.badge}</span>}
    </>
  )
}

export function RateCard({ slug, header = true }: { slug: ServiceSlug; header?: boolean }) {
  const items = RATES[slug]
  return (
    <div className="sv-rate">
      {header && (
        <div className="sv-rate-h">
          <span>Prices</span>
          <SmartLink href="/pricing">
            See full pricing <ArrowIcon />
          </SmartLink>
        </div>
      )}
      <div data-testid="service-price-row">
        {items.map((item) => (
          <div className="sv-row" key={item.name}>
            <span className="nm">
              {item.name} <Tags item={item} />
            </span>
            <span className="sp">{item.scope ?? ''}</span>
            <span className="pr">
              <Price amount={item.price} suffix={item.suffix} />
            </span>
          </div>
        ))}
      </div>
      {hasNotes(slug) && (
        <div className="sv-rate-f">
          <RateNotes slug={slug} />
        </div>
      )}
    </div>
  )
}

export function TierCards({ slug }: { slug: ServiceSlug }) {
  const items = RATES[slug]
  return (
    <>
      <div className="sv-tiers">
        {items.map((item, i) => (
          <article className={'sv-tier rv' + (item.badge ? ' ink' : '')} key={item.name}>
            <div className="top">
              <span className="n">{String(i + 1).padStart(2, '0')}</span>
              <Tags item={item} />
            </div>
            <h3>{item.name}</h3>
            {(item.time ?? item.scope) && <p>{item.time ?? item.scope}</p>}
            <b className="pr">
              <Price amount={item.price} suffix={item.suffix} />
            </b>
            {item.points && item.points.length > 0 && (
              <ul className="pts">
                {item.points.map((pt) => (
                  <li key={pt}>{pt}</li>
                ))}
              </ul>
            )}
          </article>
        ))}
      </div>
      <div className="sv-tfoot rv">
        <div className="notes">
          <RateNotes slug={slug} long />
        </div>
        <SmartLink className="btn btn-line" href="/pricing">
          See full pricing <ArrowIcon />
        </SmartLink>
      </div>
    </>
  )
}

/** The first plan of a service and its price, for the jump index. */
export function FirstPrice({ slug }: { slug: ServiceSlug }) {
  const first = RATES[slug][0]
  return (
    <>
      <small>{first.name}</small> <Price amount={first.price} suffix={first.suffix} />
    </>
  )
}
