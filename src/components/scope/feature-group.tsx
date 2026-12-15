'use client';

import { useId, useState } from 'react';
import { Check, ChevronDown, Lock } from 'lucide-react';
import type { ScopeFeature, ScopeGroup } from '@/lib/scope-catalog';

interface FeatureGroupProps {
  group: ScopeGroup;
  selected: ReadonlySet<string>;
  onToggleFeature: (featureId: string) => void;
  /** Bulk-ticks exactly the rows handed over: the visible ones, not the group. */
  onSetGroup: (features: ScopeFeature[], on: boolean) => void;
  /** Fired when someone tries to untick a locked core feature. */
  onCoreAttempt: (feature: ScopeFeature) => void;
  /** Groups holding a selection open on first render; the rest stay folded. */
  defaultOpen: boolean;
  /**
   * The rows passing the current filter. Always a subset of the group, and
   * never empty: the parent drops groups with no matches.
   */
  visibleFeatures: ScopeFeature[];
  /** A filtered list is no use folded away, so matches force the group open. */
  forceOpen?: boolean;
  /** Lowercased search term, highlighted in the rows it matched. */
  query?: string;
}

/**
 * One folding block of features, e.g. "E-Commerce / Online Store" inside the
 * Website service. A soft card with white tick rows.
 */
export function FeatureGroup({
  group,
  selected,
  onToggleFeature,
  onSetGroup,
  onCoreAttempt,
  defaultOpen,
  visibleFeatures,
  forceOpen = false,
  query = '',
}: FeatureGroupProps) {
  const [open, setOpen] = useState(defaultOpen);
  const panelId = useId();

  // Counts describe the whole group even while filtered, so the numbers never
  // disagree with the ones in the summary rail.
  const selectedCount = group.features.filter((f) => selected.has(f.id)).length;
  const isFiltered = visibleFeatures.length !== group.features.length;
  // Bulk actions apply to what is on screen, so "All" cannot tick a hidden row.
  const allOn = visibleFeatures.every((f) => selected.has(f.id));
  // A group of nothing but locked features has nothing to toggle.
  const isAllCore = visibleFeatures.every((f) => f.tier === 'core');

  const isOpen = forceOpen || open;

  return (
    <div className={'bp-grp' + (isOpen ? ' open' : '')} data-testid={`group-${group.id}`}>
      <div className="bp-gh">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={isOpen}
          aria-controls={panelId}
          disabled={forceOpen}
          className="bp-gt"
        >
          <span className="bp-chev" aria-hidden="true">
            <ChevronDown />
          </span>
          <span className="bp-gtx">
            <span className="bp-gn">
              {group.title}
              <span className={'bp-gc' + (selectedCount > 0 ? ' hot' : '')}>
                {selectedCount}/{group.features.length}
              </span>
              {isFiltered && <span className="bp-gc">· {visibleFeatures.length} shown</span>}
            </span>
            <span className="bp-gd">{group.desc}</span>
          </span>
        </button>

        {!isAllCore && (
          <button
            type="button"
            className="bp-mini"
            onClick={() => {
              onSetGroup(visibleFeatures, !allOn);
              if (!allOn) setOpen(true);
            }}
          >
            {allOn ? 'Clear' : 'All'}
          </button>
        )}
      </div>

      {/* Rows, animated open and shut by the grid row trick */}
      <div id={panelId} className="bp-gb" inert={!isOpen}>
        <div className="bp-gbi">
          <div className="bp-rows">
            {visibleFeatures.map((feature) => (
              <FeatureRow
                key={feature.id}
                feature={feature}
                checked={selected.has(feature.id)}
                onToggle={onToggleFeature}
                onCoreAttempt={onCoreAttempt}
                query={query}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────── */

interface FeatureRowProps {
  feature: ScopeFeature;
  checked: boolean;
  onToggle: (featureId: string) => void;
  onCoreAttempt: (feature: ScopeFeature) => void;
  query: string;
}

function FeatureRow({ feature, checked, onToggle, onCoreAttempt, query }: FeatureRowProps) {
  const isCore = feature.tier === 'core';

  // A locked row is not a form control, it is a statement of what is included.
  // Rendering it as a <label> around a disabled input makes it unclickable, so
  // core rows become a plain element that explains itself when clicked.
  const Wrapper = isCore ? 'div' : 'label';

  return (
    <Wrapper
      onClick={isCore ? () => onCoreAttempt(feature) : undefined}
      data-testid={`feature-${feature.id}`}
      data-checked={checked ? 'true' : 'false'}
      className={'bp-row' + (isCore ? ' core' : '') + (checked ? ' on' : '')}
    >
      {isCore ? (
        <span className="sr-only">Included, core, cannot be removed.</span>
      ) : (
        <input type="checkbox" className="sr-only" checked={checked} onChange={() => onToggle(feature.id)} />
      )}

      <span className="bp-cb" aria-hidden="true">
        {isCore ? <Lock strokeWidth={2.4} /> : <Check strokeWidth={3.2} />}
      </span>

      <span className="bp-rt">
        {/* Badges sit in the text flow, so a long title wraps and the badge
            follows the last word instead of taking a line of its own. */}
        <span className="bp-rn">
          <Highlighted text={feature.title} query={query} />
          {isCore && (
            <>
              {' '}
              <span className="bp-badge">Core</span>
            </>
          )}
          {feature.tier === 'recommended' && (
            <>
              {' '}
              <span className="bp-badge rec">Recommended</span>
            </>
          )}
        </span>
        <span className="bp-rd">
          <Highlighted text={feature.desc} query={query} />
        </span>
      </span>
    </Wrapper>
  );
}

/**
 * Marks the first occurrence of the search term so it is obvious why a row
 * survived the filter; often the reason is in the description, not the title.
 * Plain string matching, so a term full of regex punctuation is harmless.
 */
function Highlighted({ text, query }: { text: string; query: string }) {
  if (query === '') return <>{text}</>;

  const at = text.toLowerCase().indexOf(query);
  if (at === -1) return <>{text}</>;

  return (
    <>
      {text.slice(0, at)}
      <mark>{text.slice(at, at + query.length)}</mark>
      {text.slice(at + query.length)}
    </>
  );
}
