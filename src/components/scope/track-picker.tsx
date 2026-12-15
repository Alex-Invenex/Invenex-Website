'use client';

import { Check } from 'lucide-react';
import { featureIdsForTrack, type ScopeTrack } from '@/lib/scope-catalog';

interface TrackPickerProps {
  tracks: ScopeTrack[];
  selected: string[];
  onToggle: (trackId: string) => void;
}

/**
 * Step 01, the only thing on the page until at least one service is chosen.
 * Big pick cards: soft when off, ink when on (styles in v2-contact.css, .bp-track).
 */
export function TrackPicker({ tracks, selected, onToggle }: TrackPickerProps) {
  return (
    <div className="bp-tracks">
      {tracks.map((track, index) => {
        const isOn = selected.includes(track.id);
        const featureCount = featureIdsForTrack(track.id).length;

        return (
          <button
            key={track.id}
            type="button"
            onClick={() => onToggle(track.id)}
            aria-pressed={isOn}
            data-testid={`track-${track.id}`}
            className={'bp-track rv' + (isOn ? ' on' : '')}
          >
            <span className="bp-tk-top">
              <span className="bp-code">
                {String(index + 1).padStart(2, '0')} / {track.code}
              </span>
              <span className="bp-box" aria-hidden="true">
                <Check strokeWidth={3} />
              </span>
            </span>
            <span className="bp-tt">{track.title}</span>
            <span className="bp-tag">{track.tagline}</span>
            <span className="bp-blurb">{track.blurb}</span>
            <span className="bp-fc">{featureCount} features</span>
          </button>
        );
      })}
    </div>
  );
}
