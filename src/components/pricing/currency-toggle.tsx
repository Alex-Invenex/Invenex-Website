"use client";

import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { CURRENCIES, type Currency } from "@/lib/currency";
import { useCurrency } from "@/components/providers/currency-provider";

const CURRENCY_LABELS: Record<Currency, string> = {
  INR: "₹ INR",
  AED: "AED",
  USD: "$ USD",
};

// Note: stored-choice-beats-initial and corrupt-value-falls-back are both
// guaranteed by `CurrencyProvider`'s own mount-time reconciliation effect,
// which runs regardless of whether a toggle is mounted anywhere in the tree.
// The toggle only reads and writes context.
//
// Dec 2026 redesign: a white segmented switch. The ink pill slides between the
// three options; it is decorative, `aria-pressed` is what assistive tech uses.
// Styles live in v2-products.css (.pc-cur / .pc-seg).
export function CurrencyToggle({
  className,
  label = "Prices in",
}: {
  className?: string;
  /** Short words before the switch; pass "" to hide them. */
  label?: string;
}) {
  const { currency, setCurrency } = useCurrency();
  const activeIndex = Math.max(0, CURRENCIES.indexOf(currency));

  return (
    <div className={cn("pc-cur", className)}>
      {label && (
        <span className="pc-cur-l" aria-hidden="true">
          {label}
        </span>
      )}
      <div
        role="group"
        aria-label="Currency"
        className="pc-seg"
        style={{ "--i": activeIndex } as CSSProperties}
      >
        <span aria-hidden="true" className="pc-seg-pill" />
        {CURRENCIES.map((c) => {
          const active = c === currency;
          return (
            <button
              key={c}
              type="button"
              aria-pressed={active}
              onClick={() => setCurrency(c)}
              className={active ? "on" : undefined}
            >
              {CURRENCY_LABELS[c]}
            </button>
          );
        })}
      </div>
    </div>
  );
}
