"use client";

import { cn } from "@/lib/utils";
import { Price } from "./price";
import type { PriceSet } from "@/lib/pricing";

/**
 * One published price as a line in a price list: the name, its term and scope
 * on the left, the number on the right, so a column of them reads like a menu
 * and compares top to bottom on any screen. Sits inside `.pc-rates`
 * (v2-products.css).
 */
export function RateCard({
  name,
  eyebrow,
  detail,
  chips,
  price,
  suffix,
  className,
}: {
  name: string;
  /** Small line above the name: a timeline, a cadence, a minimum term. */
  eyebrow?: string;
  /** One line of scope. */
  detail?: string;
  chips?: string[];
  price: PriceSet;
  suffix?: string;
  className?: string;
}) {
  return (
    <article className={cn("pc-rate", className)}>
      <div className="pc-rate-t">
        {eyebrow && <p className="pc-when">{eyebrow}</p>}
        <h4>{name}</h4>
        {detail && <p className="pc-rate-d">{detail}</p>}
        {chips && chips.length > 0 && (
          <ul className="pc-chiplist">
            {chips.map((chip) => (
              <li key={chip}>{chip}</li>
            ))}
          </ul>
        )}
      </div>
      <p className="pc-rate-p">
        <Price amount={price} suffix={suffix} animate />
      </p>
    </article>
  );
}
