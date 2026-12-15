'use client'

import { useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

/*
 * Long legal text in the kit's .doc layout: a sticky contents rail on the
 * left (desktop only; the kit hides it under 1100px) that marks the section
 * being read, and the text in .prose. Section headings keep their numbers.
 */
export type LegalSection = { id: string; n: string; title: string; body: React.ReactNode }

export function LegalDoc({ sections, label }: { sections: LegalSection[]; label: string }) {
  const root = useRef<HTMLElement>(null)
  const [on, setOn] = useState(sections[0]?.id)

  useGSAP(
    () => {
      gsap.registerPlugin(ScrollTrigger)
      // the section being read is the last one whose heading has passed 45% of
      // the screen; at the very bottom of the page it is the last section
      const els = sections.map((s) => root.current!.querySelector<HTMLElement>(`[data-sec="${s.id}"]`))
      const pick = () => {
        const line = window.innerHeight * 0.45
        const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4
        let cur = sections[0].id
        els.forEach((el, i) => {
          if (el && el.getBoundingClientRect().top < line) cur = sections[i].id
        })
        setOn(atEnd ? sections[sections.length - 1].id : cur)
      }
      ScrollTrigger.create({ trigger: root.current, start: 'top bottom', end: 'bottom top', onUpdate: pick, onRefresh: pick })
    },
    { scope: root },
  )

  return (
    <section ref={root} className="blk" aria-label={label}>
      <div className="wrap doc">
        <nav className="toc" aria-label="On this page">
          <p>On this page</p>
          {sections.map((s) => (
            <a key={s.id} href={`#${s.id}`} className={on === s.id ? 'on' : undefined} aria-current={on === s.id ? 'location' : undefined}>
              <span>{s.n}</span>
              {s.title}
            </a>
          ))}
        </nav>
        <div className="prose">
          {sections.map((s) => (
            <div key={s.id} data-sec={s.id}>
              <h2 id={s.id}>
                {s.n}. {s.title}
              </h2>
              {s.body}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
