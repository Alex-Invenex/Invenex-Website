'use client'

import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

/*
 * The phone's way to compare a row of plans: every name, term and price in one
 * short list above the swipeable cards. A tap brings that plan's card into
 * view; the row of the card on screen is marked in ink as the cards are
 * swiped. Hidden wherever the cards already sit side by side (v2-products.css).
 */
export type GlanceItem = { id: string; name: string; meta: string; price: ReactNode; tag?: string }

export function Glance({
  items,
  active,
  onPick,
  label,
  controls,
  className,
}: {
  items: GlanceItem[]
  active: number
  onPick: (index: number) => void
  label: string
  /** id of the card row the buttons move */
  controls: string
  className?: string
}) {
  return (
    <div className={cn('pc-glance', className)}>
      <p className="pc-glance-l" id={`${controls}-gl`}>
        {label}
      </p>
      <ul aria-labelledby={`${controls}-gl`}>
        {items.map((it, i) => (
          <li key={it.id}>
            <button type="button" aria-controls={controls} aria-current={i === active ? 'true' : undefined} onClick={() => onPick(i)}>
              <span className="gn">
                {it.name}
                {it.tag && <small>{it.tag}</small>}
              </span>
              <span className="gm">{it.meta}</span>
              <span className="gp">{it.price}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
