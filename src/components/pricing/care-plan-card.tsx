"use client";

import { cn } from "@/lib/utils";
import { CheckMark } from "@/components/v2/products/marks";
import { Price } from "./price";
import type { CarePlan } from "@/lib/pricing";

/*
 * Dec 2026 redesign: same panel as the build tiers; the default plan
 * (Momentum, the one included with Growth and Platform builds) is the ink card.
 * Styles: v2-products.css (.pc-card).
 */
export function CarePlanCard({
  plan,
  className,
  ref,
}: {
  plan: CarePlan;
  className?: string;
  /** Set by `CarePlanRow` so the row can measure this card. */
  ref?: React.Ref<HTMLElement>;
}) {
  const isDefault = Boolean(plan.isDefault);

  return (
    <article
      ref={ref}
      data-default={plan.isDefault ? "true" : undefined}
      className={cn("pc-card pc-care", isDefault && "ink", className)}
    >
      <div className="pc-head">
        <div className="pc-top">
          <p className="pc-when">{plan.responseTime}</p>
          {plan.badge && <span className="pc-badge">{plan.badge}</span>}
        </div>
        <h3>{plan.name}</h3>
      </div>

      <p className="pc-price">
        <Price amount={plan.price} suffix="/mo" animate />
      </p>

      <ul className="pc-list">
        {plan.features.map((item) => (
          <li key={item}>
            <CheckMark />
            <span>{item}</span>
          </li>
        ))}
      </ul>

      {isDefault && (
        <p className="pc-incl">First month included in Growth and Platform builds.</p>
      )}
    </article>
  );
}
