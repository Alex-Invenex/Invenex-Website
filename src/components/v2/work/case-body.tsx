import Image from 'next/image'
import type { CSSProperties } from 'react'
import { OutIcon } from '../icons'
import { TYPE_NOUN, type WorkCase } from '@/lib/v2/work-data'

/* The case study body: the story (brief and what we built, or the short
   version), results, screens of the live site and the client quote. */
const hostOf = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')

function Gallery({ c, host }: { c: WorkCase; host: string }) {
  return (
    <section className="blk" aria-labelledby="g-h" style={c.full ? undefined : { paddingTop: 0 }}>
      <div className="wrap">
        <div className="ph">
          <div>
            <p className="eyebrow">On screen</p>
            <h2 className="disp" id="g-h">
              The live site, page by page.
            </h2>
          </div>
          <a className="btn btn-line" href={c.url} target="_blank" rel="noopener">
            Open {host} <OutIcon />
          </a>
        </div>
        <div className="gal">
          {c.gallery.map((g, k) => (
            <figure className="rv" key={g}>
              <div className="fr">
                <Image src={g} alt={`${c.name}, screen ${k + 1}`} width={1600} height={1000} sizes="(max-width: 900px) 100vw, 1200px" />
              </div>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}

export function CaseBody({ c }: { c: WorkCase }) {
  const host = hostOf(c.url)
  return (
    <>
      {c.full ? (
        <>
          <section className="blk" aria-label="The project">
            <div className="wrap story">
              <div className="srow">
                <h2 className="disp rv">The brief</h2>
                <p className="rv">{c.challenge}</p>
              </div>
              <div className="srow">
                <h2 className="disp rv">What we built</h2>
                <div>
                  <p className="rv">{c.solution}</p>
                </div>
              </div>
            </div>
          </section>
          <section className="say cres" aria-labelledby="r-h">
            <div className="wrap">
              <h2 id="r-h">What changed for {c.name}.</h2>
              <div className="facts">
                {c.results?.map((r) => (
                  <div className="rv" key={r.label}>
                    <b>{r.metric}</b>
                    <span>{r.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </>
      ) : (
        <section className="blk" aria-label="The project">
          <div className="wrap story">
            <div className="srow">
              <h2 className="disp rv">What we built</h2>
              <div>
                <p className="rv">
                  We designed and built {c.name}&apos;s {TYPE_NOUN[c.type]}. It is live now; open it to see it working.
                </p>
                <div className="cta rv" style={{ marginTop: 28 }}>
                  <a className="btn btn-ink" href={c.url} target="_blank" rel="noopener">
                    Visit {host} <OutIcon />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}
      {c.gallery.length > 0 && <Gallery c={c} host={host} />}
      {c.quote && (
        <section className="blk" aria-labelledby="q-h" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <h2 className="sr-only" id="q-h">
              In their words
            </h2>
            <div className="vox cvox">
              <figure className="vq rv">
                <blockquote>“{c.quote.quote}”</blockquote>
                <figcaption>
                  <b>{c.quote.author}</b>
                  <span>{c.quote.role}</span>
                </figcaption>
              </figure>
              <div className="vimg rv" style={{ '--pb': c.bg } as CSSProperties}>
                <Image className="on" src={`/home/work/${c.key}-s.jpg`} alt="" fill sizes="(max-width: 760px) 100vw, 40vw" />
              </div>
            </div>
          </div>
        </section>
      )}
    </>
  )
}
