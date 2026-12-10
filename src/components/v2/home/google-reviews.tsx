'use client'

import { useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { GOOGLE_RATING, GOOGLE_REVIEWS } from '@/lib/v2/home-data'
import { StarIcon } from '../icons'

/*
 * Google reviews, copied word for word from the public Google listing
 * (5.0 from 12 reviews; Google shows these five to signed-out visitors).
 * The score counts up and the stars land one by one; the reviews rise in turn.
 */
const Stars = ({ n = 5 }: { n?: number }) => (
  <>
    {Array.from({ length: n }, (_, i) => (
      <StarIcon key={i} />
    ))}
  </>
)

export function GoogleReviews() {
  const ref = useRef<HTMLElement>(null)
  useGSAP(
    () => {
      gsap.registerPlugin(ScrollTrigger)
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const n = ref.current!.querySelector('#gnum')!
        ScrollTrigger.create({
          trigger: '.score',
          start: 'top 80%',
          once: true,
          onEnter: () => {
            const o = { v: 0 }
            gsap.to(o, {
              v: GOOGLE_RATING.score,
              duration: 1.6,
              ease: 'power3.out',
              onUpdate: () => {
                n.textContent = o.v.toFixed(1)
              },
            })
            gsap.from('#gstars svg', { scale: 0, rotation: -60, transformOrigin: '50% 50%', duration: 0.7, ease: 'back.out(2.2)', stagger: 0.1, delay: 0.3 })
          },
        })
        ScrollTrigger.batch('.rv1', { start: 'top 90%', once: true, onEnter: (b) => gsap.from(b, { y: 50, autoAlpha: 0, duration: 1, ease: 'expo.out', stagger: 0.09 }) })
      })
      return () => mm.revert()
    },
    { scope: ref },
  )
  return (
    <section ref={ref} className="blk" id="reviews" aria-labelledby="g-t" style={{ paddingTop: 0 }}>
      <div className="wrap">
        <div className="ph">
          <div>
            <p className="eyebrow">Google reviews</p>
            <h2 className="disp" id="g-t">
              Rated {GOOGLE_RATING.score.toFixed(1)} on Google.
            </h2>
          </div>
          <p className="lede">Twelve reviews from the people we have built for, every one of them five stars.</p>
        </div>
        <div className="gr">
          <aside className="score" aria-label="Google rating">
            <span className="num" id="gnum">
              {GOOGLE_RATING.score.toFixed(1)}
            </span>
            <span className="stars" id="gstars" role="img" aria-label="5 out of 5 stars">
              <Stars />
            </span>
            <p>
              <b>{GOOGLE_RATING.count} reviews</b> on Google for Invenex Solutions, Koratty.
            </p>
            <a className="btn btn-pri" href={GOOGLE_RATING.url} target="_blank" rel="noopener noreferrer">
              Read them on Google
            </a>
          </aside>
          <div className="rvs">
            {GOOGLE_REVIEWS.map((r) => (
              <article className="rv1" key={r.name}>
                <header>
                  <span className="av" aria-hidden="true">
                    {r.name[0]}
                  </span>
                  <div>
                    <b>{r.name}</b>
                    <span className="stars" role="img" aria-label="5 stars">
                      <Stars />
                    </span>
                  </div>
                </header>
                <blockquote>{r.text}</blockquote>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
