import { GOOGLE_RATING } from '@/lib/v2/home-data'

/*
 * A short line of proof under a page's main buttons: the Google rating,
 * linked to the reviews. Big sites put proof right beside the button they
 * want pressed; it answers "can I trust them?" at the moment of deciding.
 */
export function TrustLine({ className = '' }: { className?: string }) {
  return (
    <a className={'trust ' + className} href={GOOGLE_RATING.url} target="_blank" rel="noopener noreferrer">
      <span className="ts" aria-hidden="true">
        ★★★★★
      </span>
      <span>
        <b>{GOOGLE_RATING.score.toFixed(1)}</b> on Google from {GOOGLE_RATING.count} client reviews
      </span>
    </a>
  )
}
