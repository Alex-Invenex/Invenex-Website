'use client';

import { Search, X } from 'lucide-react';
import type { FeatureTier } from '@/lib/scope-catalog';

export type TierFilter = 'all' | FeatureTier;

const tierFilters: { value: TierFilter; label: string }[] = [
  { value: 'all', label: 'Everything' },
  { value: 'core', label: 'Core' },
  { value: 'recommended', label: 'Recommended' },
  { value: 'optional', label: 'Optional' },
];

interface FeatureFilterProps {
  query: string;
  onQueryChange: (value: string) => void;
  tier: TierFilter;
  onTierChange: (tier: TierFilter) => void;
  selectedOnly: boolean;
  onSelectedOnlyChange: (value: boolean) => void;
  /** Features currently passing the filter, across every chosen service. */
  shownCount: number;
  /** Features in the chosen services altogether. */
  totalCount: number;
  isFiltering: boolean;
  onClear: () => void;
}

/**
 * Search and narrow the feature lists. With six services chosen there are 225
 * rows below this; finding "invoice" by scrolling is not a reasonable ask.
 */
export function FeatureFilter({
  query,
  onQueryChange,
  tier,
  onTierChange,
  selectedOnly,
  onSelectedOnlyChange,
  shownCount,
  totalCount,
  isFiltering,
  onClear,
}: FeatureFilterProps) {
  return (
    <div className="bp-filter" data-testid="feature-filter">
      <div className="bp-search">
        <Search aria-hidden="true" />
        <input
          type="search"
          id="scope-feature-search"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Search features: “invoice”, “WhatsApp”, “booking”…"
          aria-label="Search features"
        />
        {query !== '' && (
          <button type="button" onClick={() => onQueryChange('')} aria-label="Clear search">
            <X aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="bp-frow">
        <div role="group" aria-label="Filter by feature type" className="bp-chips">
          {tierFilters.map((option) => (
            <button
              key={option.value}
              type="button"
              className={'bp-chip' + (tier === option.value ? ' on' : '')}
              aria-pressed={tier === option.value}
              onClick={() => onTierChange(option.value)}
            >
              {option.label}
            </button>
          ))}
          <span className="bp-sep" aria-hidden="true" />
          <button
            type="button"
            className={'bp-chip' + (selectedOnly ? ' on' : '')}
            aria-pressed={selectedOnly}
            onClick={() => onSelectedOnlyChange(!selectedOnly)}
          >
            Ticked only
          </button>
        </div>

        <p className="bp-shown" aria-live="polite">
          <b className={isFiltering ? 'hot' : undefined}>{shownCount}</b> / {totalCount} shown
        </p>

        {isFiltering && (
          <button type="button" className="bp-mini" onClick={onClear}>
            Reset filters
          </button>
        )}
      </div>
    </div>
  );
}
