'use client'

import Image from 'next/image'
import { useState } from 'react'
import type { CSSProperties } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SmartLink } from '../smart-link'
import { ArrowIcon } from '../icons'
import { TYPE_FILTER, WORK_CASES, heroShot, type WorkCase, type WorkType } from '@/lib/v2/work-data'

type Filter = 'all' | WorkType
const TYPES: [Filter, string][] = [['all', 'All'], ...(Object.entries(TYPE_FILTER) as [WorkType, string][])]
const count = (t: Filter) => (t === 'all' ? WORK_CASES.length : WORK_CASES.filter((c) => c.type === t).length)

/*
 * The /portfolio index: head, filter chips and the project grid. Every fifth
 * project of the shown list takes a full-width colour panel, the rest are cards.
 */
function Panel({ c, priority, shown }: { c: WorkCase; priority: boolean; shown: boolean }) {
  const style = { '--pb': c.bg, '--pf': c.dark ? '#FFFFFF' : '#0E0E0E' } as CSSProperties
  return (
    <article className={'pan rv' + (c.feat ? '' : ' side') + (shown ? ' in' : '')} data-type={c.type} style={style}>
      <div className="tx">
        <div>
          <small>{c.what}</small>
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
        <Image
          src={heroShot(c)}
          alt={`${c.name} on a device in a studio shot`}
          fill
          sizes="(max-width: 900px) 100vw, 1200px"
          priority={priority}
        />
      </div>
      <SmartLink href={`/portfolio/${c.slug}`} aria-label={`${c.name}: see the project`}>{null}</SmartLink>
    </article>
  )
}

function Card({ c, shown }: { c: WorkCase; shown: boolean }) {
  return (
    <article className={'wc rv' + (shown ? ' in' : '')} data-type={c.type} style={{ '--pb': c.bg } as CSSProperties}>
      <div className="pic">
        <Image src={`/home/work/${c.key}-s.jpg`} alt={`${c.name} on a device in a studio shot`} width={1600} height={1000} sizes="(max-width: 900px) 100vw, 50vw" />
      </div>
      <div className="body">
        <div>
          <small>{c.what}</small>
          <h3>{c.name}</h3>
        </div>
        <span className="go" aria-hidden="true">
          <ArrowIcon />
        </span>
      </div>
      <SmartLink href={`/portfolio/${c.slug}`} aria-label={`${c.name}: see the project`}>{null}</SmartLink>
    </article>
  )
}

export function WorkIndex() {
  const [type, setType] = useState<Filter>('all')
  // after the first filter change, new items skip the scroll reveal and show at once
  const [touched, setTouched] = useState(false)
  const list = type === 'all' ? WORK_CASES : WORK_CASES.filter((c) => c.type === type)

  const pick = (t: Filter) => {
    setType(t)
    setTouched(true)
    requestAnimationFrame(() => ScrollTrigger.refresh())
  }

  return (
    <>
      <section className="whead" aria-labelledby="w-h">
        <div className="wrap">
          <div className="ph">
            <div>
              <p className="eyebrow">Our work</p>
              <h1 className="disp" id="w-h">
                Work we designed and built.
              </h1>
            </div>
            <p className="lede">Sixteen websites, online stores and apps for businesses in India and the UAE, made by our team in Kochi. Open any of them to see what we built.</p>
          </div>
        </div>
      </section>
      <section aria-label="Projects">
        <div className="wrap">
          <div className="filters">
            <div className="chips" role="group" aria-label="Show projects">
              {TYPES.map(([t, label]) => (
                <button key={t} type="button" aria-pressed={type === t} onClick={() => pick(t)}>
                  {label} <span>{count(t)}</span>
                </button>
              ))}
            </div>
            <p className="count" aria-live="polite">
              {list.length} project{list.length === 1 ? '' : 's'}
            </p>
          </div>
          <div className="wgrid">
            {list.map((c, i) => (i % 5 === 0 ? <Panel key={c.key} c={c} priority={i === 0} shown={touched} /> : <Card key={c.key} c={c} shown={touched} />))}
          </div>
        </div>
      </section>
    </>
  )
}
