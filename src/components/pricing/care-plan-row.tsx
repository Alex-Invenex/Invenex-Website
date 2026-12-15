"use client";

import { CARE_PLANS } from "@/lib/pricing";
import { Glance } from "@/components/v2/products/glance";
import { CarePlanCard } from "./care-plan-card";
import { Price } from "./price";
import { useSnapRow } from "./use-snap-row";

const DEFAULT_INDEX = Math.max(
  0,
  CARE_PLANS.findIndex((plan) => plan.isDefault)
);

/**
 * The three Care Plans: three across on a wide screen, a scroll-snap row with
 * the at-a-glance list above it on a phone. Same gesture as the build ladder,
 * and the same rule: cheapest → dearest in the DOM, opened on the plan that is
 * actually included with a Growth build.
 */
export function CarePlanRow() {
  const { scrollerRef, setItemRef, active, scrollToIndex } =
    useSnapRow(DEFAULT_INDEX);

  return (
    <div className="pc-rowset pc-r3">
      <div className="pc-ladder pc-ladder3" id="care-row" data-hscroll ref={scrollerRef}>
        {CARE_PLANS.map((plan, index) => (
          <CarePlanCard key={plan.id} plan={plan} ref={setItemRef(index)} className="pc-slot rv" />
        ))}
      </div>
      {/* After the cards in the DOM so a hidden list never comes first; CSS lifts it above them on a phone. */}
      <Glance
        label="All three at a glance. Tap one to see what it includes."
        controls="care-row"
        active={active}
        onPick={(i) => scrollToIndex(i, true)}
        items={CARE_PLANS.map((p) => ({
          id: p.id,
          name: p.name,
          meta: p.responseTime,
          price: <Price amount={p.price} suffix="/mo" />,
        }))}
      />
    </div>
  );
}
