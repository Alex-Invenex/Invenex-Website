import Image from 'next/image'
import type { CSSProperties } from 'react'
import { SmartLink } from '../smart-link'
import { ArrowIcon } from '../icons'
import { heroShot, type WorkCase } from '@/lib/v2/work-data'

/* The panel at the foot of a case study that leads to the next project. */
export function NextProject({ c }: { c: WorkCase }) {
  const style = { '--pb': c.bg, '--pf': c.dark ? '#FFFFFF' : '#0E0E0E' } as CSSProperties
  return (
    <section className="next" aria-labelledby="n-h" style={{ paddingBottom: 'clamp(80px,9vw,140px)' }}>
      <div className="wrap">
        <h2 className="sr-only" id="n-h">
          Next project
        </h2>
        <article className={'pan rv' + (c.feat ? '' : ' side')} style={style}>
          <div className="tx">
            <div>
              <small>Next project · {c.what}</small>
              <h3>{c.name}</h3>
            </div>
            <div>
              <p>{c.excerpt}</p>
              <span className="more">
                See the project <ArrowIcon />
              </span>
            </div>
          </div>
          <div className="vis">
            <Image src={heroShot(c)} alt={`${c.name} on a device in a studio shot`} fill sizes="(max-width: 900px) 100vw, 1200px" />
          </div>
          <SmartLink href={`/portfolio/${c.slug}`} aria-label={`Next project: ${c.name}`}>
            {null}
          </SmartLink>
        </article>
      </div>
    </section>
  )
}
