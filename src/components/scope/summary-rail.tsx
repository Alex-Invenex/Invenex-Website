'use client';

import { ArrowRight, Check, Link2, RotateCcw } from 'lucide-react';

export interface TrackTally {
  id: string;
  title: string;
  selected: number;
  total: number;
}

interface SummaryProps {
  tallies: TrackTally[];
  selectedCount: number;
  totalCount: number;
  onContinue: () => void;
  onReset: () => void;
  /** Copies a link that restores this exact selection. */
  onCopyLink: () => void;
  copied: boolean;
}

/**
 * Sticky desktop rail, an ink panel: live count, per-service breakdown,
 * continue, reset and a link to the selection so a long session is never lost.
 */
export function SummaryRail({
  tallies,
  selectedCount,
  totalCount,
  onContinue,
  onReset,
  onCopyLink,
  copied,
}: SummaryProps) {
  const pct = totalCount === 0 ? 0 : selectedCount / totalCount;

  return (
    <div className="bp-sum" data-testid="summary-rail">
      <div className="bp-sum-top">
        <h3>Your selection</h3>
        <p className="bp-big">
          <b>{selectedCount}</b>
          <span> / {totalCount} features</span>
        </p>
        <div className="bp-meter" aria-hidden="true">
          <i style={{ transform: `scaleX(${pct})` }} />
        </div>
      </div>

      <div className="bp-tally" data-lenis-prevent>
        {tallies.length === 0 ? (
          <p className="bp-empty">Nothing selected yet. Tick the features you want.</p>
        ) : (
          tallies.map((t) => (
            <div key={t.id} className="bp-tl">
              <span>{t.title}</span>
              <b>
                {t.selected}/{t.total}
              </b>
            </div>
          ))
        )}
      </div>

      <div className="bp-sum-act">
        <button type="button" className="btn btn-wh" onClick={onContinue} disabled={selectedCount === 0}>
          Continue <ArrowRight aria-hidden="true" />
        </button>
        <button type="button" className="bp-ghost" onClick={onCopyLink} disabled={selectedCount === 0}>
          {copied ? (
            <>
              <Check aria-hidden="true" />
              Link copied
            </>
          ) : (
            <>
              <Link2 aria-hidden="true" />
              Copy link to selection
            </>
          )}
        </button>
        <button type="button" className="bp-ghost" onClick={onReset}>
          <RotateCcw aria-hidden="true" />
          Reset to recommended
        </button>
      </div>
    </div>
  );
}

/**
 * Phone counterpart: a fixed white bar so the count and Continue are always
 * in reach. Fully opaque, never glass, so rows behind it never show through.
 */
export function SummaryBar({
  selectedCount,
  totalCount,
  onContinue,
  label = 'Continue',
  away = false,
}: Pick<SummaryProps, 'selectedCount' | 'totalCount' | 'onContinue'> & {
  /** What tapping the bar does next, so it never skips a step. */
  label?: string;
  /** Slides out once the details form has been scrolled past. */
  away?: boolean;
}) {
  return (
    <div className={'bp-bar' + (away ? ' away' : '')} data-testid="summary-bar" inert={away}>
      <div className="bp-bar-in">
        <p>
          <b>{selectedCount}</b> / {totalCount} <span>features</span>
        </p>
        <button type="button" className="btn btn-pri" onClick={onContinue} disabled={selectedCount === 0}>
          {label}
          <ArrowRight aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
