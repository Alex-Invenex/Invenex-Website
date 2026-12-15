'use client';

import { Check } from 'lucide-react';

export interface StepNavItem {
  /** 1-based, and genuinely sequential: step 03 cannot be done before 01. */
  step: number;
  label: string;
  /** A step the customer has not unlocked yet is shown but not reachable. */
  enabled: boolean;
}

interface StepNavProps {
  items: StepNavItem[];
  active: number;
  onJump: (step: number) => void;
}

/**
 * Sticky progress for the three steps: a white segmented bar under the site
 * nav, the current step in ink, finished ones ticked, and a thin rule that
 * fills as the customer moves down the page.
 */
export function StepNav({ items, active, onJump }: StepNavProps) {
  const filled =
    items.length < 2
      ? 0
      : (Math.min(Math.max(active, 1), items.length) - 1) / (items.length - 1);

  return (
    <nav aria-label="Scope builder progress" className="bp-nav" data-testid="step-nav">
      <div className="bp-nav-in">
        <ol>
          {items.map((item) => {
            const isActive = item.step === active;
            const isDone = item.step < active;

            return (
              <li key={item.step}>
                <button
                  type="button"
                  onClick={() => onJump(item.step)}
                  disabled={!item.enabled}
                  aria-current={isActive ? 'step' : undefined}
                  className={'bp-sn' + (isActive ? ' on' : '') + (isDone ? ' done' : '')}
                >
                  <span className="bp-sd" aria-hidden="true">
                    {isDone ? <Check strokeWidth={3} /> : String(item.step).padStart(2, '0')}
                  </span>
                  {item.label}
                </button>
              </li>
            );
          })}
        </ol>
        <span className="bp-rule" aria-hidden="true">
          <i style={{ transform: `scaleX(${filled})` }} />
        </span>
      </div>
    </nav>
  );
}
