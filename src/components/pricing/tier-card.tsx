"use client";

import Link from "next/link";
import { useId, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { CheckMark, CrossMark } from "@/components/v2/products/marks";
import { Price } from "./price";
import type { Tier } from "@/lib/pricing";

/**
 * How many "includes" a card shows before the rest go behind a disclosure.
 * Four keeps five cards comparable at a glance; a ten-item list on one column
 * and a two-item list on another destroys that.
 *
 * Exclusions are NEVER collapsed. They are the reason a serious buyer moves
 * up a tier by themselves, so they stay in the open on every viewport.
 */
const VISIBLE_INCLUDES = 4;

/** The default tier shows two more: it is the card the page is built around. */
const VISIBLE_INCLUDES_DEFAULT = 6;

/*
 * Dec 2026 redesign: a plain rounded panel on white; the default tier (Growth)
 * is the ink card with white text. The card's five parts (head, price, button,
 * includes, exclusions) are direct children so the ladder can line them up
 * across the row with CSS subgrid. Styles: v2-products.css (.pc-card).
 */
export function TierCard({
  tier,
  ctaHref = "/contact",
  ctaLabel,
  cta,
  className,
}: {
  tier: Tier;
  ctaHref?: string;
  ctaLabel?: string;
  /** A ready-made button (e.g. a page-transition link); replaces the default link. */
  cta?: ReactNode;
  className?: string;
}) {
  const isDefault = Boolean(tier.isDefault);
  // The default tier opens with its full list showing.
  const [expanded, setExpanded] = useState(isDefault);
  const detailsId = useId();

  const limit = isDefault ? VISIBLE_INCLUDES_DEFAULT : VISIBLE_INCLUDES;
  const head = tier.includes.slice(0, limit);
  const rest = tier.includes.slice(limit);

  return (
    <article
      data-default={tier.isDefault ? "true" : undefined}
      className={cn("pc-card", isDefault && "ink", className)}
    >
      <div className="pc-head">
        <div className="pc-top">
          <p className="pc-when">{tier.timeline}</p>
          {tier.badge && <span className="pc-badge">{tier.badge}</span>}
        </div>
        <h3>{tier.name}</h3>
        <p className="pc-promise">{tier.promise}</p>
      </div>

      <p className="pc-price">
        <Price amount={tier.price} animate />
      </p>

      <div className="pc-go">
        {cta ?? (
          <Link
            href={ctaHref}
            className={cn("btn", isDefault ? "btn-wh" : "btn-ink")}
          >
            {ctaLabel ?? `Choose ${tier.name}`}
          </Link>
        )}
      </div>

      <div className="pc-rest">
        <div className="pc-inc">
          <ul className="pc-list">
            {head.map((item) => (
              <li key={item}>
                <CheckMark />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          {/* A native <details>: the rest of the includes are part of what the
            tier costs, so they stay reachable before hydration and with
            JavaScript off. `open` is mirrored into state via onToggle. */}
          {rest.length > 0 && (
            <details
              className="pc-more"
              open={expanded}
              onToggle={(event) => setExpanded(event.currentTarget.open)}
            >
              <summary aria-controls={detailsId}>
                {/* Both labels ship; CSS shows the one that matches [open]. */}
                <span className="m">Everything in detail</span>
                <span className="l">Show less</span>
                <i aria-hidden="true" />
              </summary>
              <ul id={detailsId} className="pc-list">
                {rest.map((item) => (
                  <li key={item}>
                    <CheckMark />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </div>

        <div className="pc-exc-slot">
          {tier.excludes.length > 0 && (
            <div className="pc-exc">
              <p>Not included — on purpose:</p>
              <ul className="pc-list">
                {tier.excludes.map((item) => (
                  <li key={item}>
                    <CrossMark />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
