'use client';

import { useId, useRef, useState } from 'react';
import { Check, ChevronDown, Link2, Lock, Pencil, X } from 'lucide-react';
import type { ScopeSummary } from '@/lib/scope-catalog';

interface ReviewPanelProps {
  summary: ScopeSummary;
  /** Untick one feature straight from the review list. */
  onRemove: (featureId: string) => void;
  /** Someone tried to drop a locked core feature. */
  onCoreAttempt: (title: string) => void;
  /** Back up to the feature lists. */
  onEdit: () => void;
  shareUrl: string;
  onCopyLink: () => void;
  copied: boolean;
}

/**
 * Step 03, beside the form: exactly what is about to be sent, grouped the way
 * the quote will be, with everything still removable. The last chance to catch
 * a feature that was ticked by accident, or one that is missing.
 */
export function ReviewPanel({
  summary,
  onRemove,
  onCoreAttempt,
  onEdit,
  shareUrl,
  onCopyLink,
  copied,
}: ReviewPanelProps) {
  const urlRef = useRef<HTMLInputElement>(null);
  const listId = useId();

  /* On a phone the full list is hundreds of rows tall and would bury the form,
     so it starts folded there. On desktop it is always open: the toggle and
     the fold both disappear at 1100px. */
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="bp-rev" data-testid="review-panel">
      <div className="bp-rev-h">
        <div>
          <h3>What you are sending</h3>
          <p>
            <b>{summary.selectedCount}</b> feature{summary.selectedCount === 1 ? '' : 's'} across{' '}
            <b>{summary.tracks.length}</b> service{summary.tracks.length === 1 ? '' : 's'}
          </p>
        </div>
        <button type="button" className="bp-mini" onClick={onEdit}>
          <Pencil aria-hidden="true" />
          Change features
        </button>
      </div>

      {/* Phone-only toggle for the list below */}
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
        aria-controls={listId}
        className="bp-rev-t"
        data-testid="review-toggle"
      >
        {expanded
          ? 'Hide the list'
          : `Check all ${summary.selectedCount} feature${summary.selectedCount === 1 ? '' : 's'}`}
        <ChevronDown aria-hidden="true" className={expanded ? 'up' : undefined} />
      </button>

      {/* Selection, grouped as the quote will be. Capped and scrollable on
          desktop so the form stays within reach; on phones it folds instead,
          since a scroll box mid-page swallows swipes meant for the page. */}
      <div id={listId} className={'bp-rev-l' + (expanded ? ' open' : '')} data-lenis-prevent>
        {summary.tracks.map((track) => (
          <section key={track.code} className="bp-rev-s">
            <div className="bp-rev-sh">
              <h4>{track.title}</h4>
              <span>
                {track.selectedCount}/{track.totalCount}
              </span>
            </div>

            {track.groups.map((group) => (
              <div key={group.title} className="bp-rev-g">
                <p>{group.title}</p>
                <ul>
                  {group.features.map((feature) => {
                    const isCore = feature.tier === 'core';

                    return (
                      <li key={feature.id}>
                        <button
                          type="button"
                          onClick={() => (isCore ? onCoreAttempt(feature.title) : onRemove(feature.id))}
                          aria-label={isCore ? `${feature.title}, core, stays in` : `Remove ${feature.title}`}
                          data-testid={`review-chip-${feature.id}`}
                          className={'bp-rchip' + (isCore ? ' core' : '')}
                        >
                          {isCore ? <Lock aria-hidden="true" /> : <X aria-hidden="true" />}
                          {feature.title}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </section>
        ))}
      </div>

      {/* Share */}
      <div className="bp-share">
        <label htmlFor="scope-share-url">Link to this selection</label>
        <div className="bp-share-r">
          <input
            ref={urlRef}
            id="scope-share-url"
            type="text"
            readOnly
            value={shareUrl}
            onFocus={(e) => e.currentTarget.select()}
          />
          <button
            type="button"
            className="btn btn-line"
            onClick={() => {
              urlRef.current?.select();
              onCopyLink();
            }}
            data-testid="copy-scope-link"
          >
            {copied ? (
              <>
                <Check aria-hidden="true" />
                Copied
              </>
            ) : (
              <>
                <Link2 aria-hidden="true" />
                Copy link
              </>
            )}
          </button>
        </div>
        <p>Send it to a colleague, or keep it to pick this up later. Opening it restores every tick on this page.</p>
      </div>
    </div>
  );
}
