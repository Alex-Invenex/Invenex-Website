"use client";

import { TIERS } from "@/lib/pricing";
import { SmartLink } from "@/components/v2/smart-link";
import { ArrowIcon } from "@/components/v2/icons";
import { Glance } from "@/components/v2/products/glance";
import { TierCard } from "./tier-card";
import { Price } from "./price";
import { useSnapRow } from "./use-snap-row";

const DEFAULT_INDEX = Math.max(
  0,
  TIERS.findIndex((tier) => tier.isDefault)
);

/**
 * The five build tiers as one ladder.
 *
 * One DOM for every viewport: five cards side by side on a wide screen, a
 * scroll-snap row below that (see `.pc-ladder` in v2-products.css). One DOM,
 * because the ladder's order is load-bearing: it must read cheapest → dearest
 * everywhere, and duplicated markup would put two "Most chosen" badges in the
 * accessibility tree.
 *
 * Wherever the cards scroll, a short list of all five names, terms and prices
 * sits above them so a phone can compare the whole ladder in one look; a tap
 * brings that card into view. The row opens on Growth, not on Launchpad: the
 * middle of the ladder is where the comparison starts.
 */
export function TierLadder() {
  const { scrollerRef, setItemRef, active, scrollToIndex } =
    useSnapRow(DEFAULT_INDEX);

  return (
    <div className="pc-rowset pc-r5">
      <div className="pc-ladder" id="tier-row" data-hscroll ref={scrollerRef}>
        {TIERS.map((tier, index) => (
          <div
            key={tier.id}
            className="pc-slot rv"
            data-tier={tier.id}
            ref={setItemRef(index)}
          >
            <TierCard
              tier={tier}
              cta={
                <SmartLink
                  href="/contact"
                  className={tier.isDefault ? "btn btn-wh" : "btn btn-ink"}
                >
                  {tier.isDefault ? `Start with ${tier.name}` : `Choose ${tier.name}`}
                  <ArrowIcon />
                </SmartLink>
              }
            />
          </div>
        ))}
      </div>
      {/* After the cards in the DOM so a hidden list never comes first; CSS lifts it above them on a phone. */}
      <Glance
        label="All five at a glance. Tap one to see what it includes."
        controls="tier-row"
        active={active}
        onPick={(i) => scrollToIndex(i, true)}
        items={TIERS.map((t) => ({
          id: t.id,
          name: t.name,
          meta: t.timeline,
          price: <Price amount={t.price} />,
        }))}
      />
    </div>
  );
}
