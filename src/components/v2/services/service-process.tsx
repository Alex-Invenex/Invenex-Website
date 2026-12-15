'use client'

import { useRef, type ReactNode } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { Price } from '@/components/pricing/price'
import { BLUEPRINT, CARE_PLANS } from '@/lib/pricing'

/*
 * The five stages of a project, with the weeks each usually takes, on the
 * homepage's process line (.steps). The black line draws with the scroll and
 * each stage's dot lights as the line reaches it. Used on /services and on
 * every service page. Under reduced motion the line is simply drawn.
 */
const momentum = CARE_PLANS.find((p) => p.id === 'momentum')!

const STEPS: { title: string; duration: string; highlight: string; text: ReactNode }[] = [
  {
    title: 'Discovery',
    duration: 'Week 1',
    highlight: 'Research & strategy',
    text: (
      <>
        Discovery is where most agencies guess. We don&apos;t: for larger projects it&apos;s a paid Blueprint{' '}
        <span className="sv-nw">
          (<Price amount={BLUEPRINT.price} />)
        </span>
        , credited back in full when you build with us.
      </>
    ),
  },
  {
    title: 'Strategy',
    duration: 'Week 1',
    highlight: 'Planning & roadmap',
    text: 'A detailed roadmap for your project. From technology choices to timeline milestones, every decision is made on purpose.',
  },
  {
    title: 'Design',
    duration: 'Weeks 2–3',
    highlight: 'UI/UX & prototyping',
    text: 'From wireframes to high-fidelity prototypes: interfaces that are easy to use and look like your brand.',
  },
  {
    title: 'Development',
    duration: 'Weeks 3–5',
    highlight: 'Engineering & QA',
    text: 'Clean, scalable code with Next.js, React and modern tools. Every feature is tested before it ships.',
  },
  {
    title: 'Launch',
    duration: 'Week 6',
    highlight: 'Deploy & growth',
    text: (
      <>
        Launch day is the start. We stay on for support, analytics and steady improvements, and Growth and Platform
        builds include the first month of Momentum care{' '}
        <span className="sv-nw">
          (<Price amount={momentum.price} suffix="/mo" />)
        </span>
        . Most clients keep it.
      </>
    ),
  },
]

export function ServiceProcess({ lede, testId }: { lede?: string; testId?: string }) {
  const ref = useRef<HTMLElement>(null)
  useGSAP(
    () => {
      gsap.registerPlugin(ScrollTrigger)
      const steps = ref.current!.querySelector<HTMLElement>('.steps')!
      const sts = [...steps.children] as HTMLElement[]
      const light = (v: number) => sts.forEach((s, i) => s.classList.toggle('on', v >= i / sts.length - 0.001))
      const mm = gsap.matchMedia()
      mm.add({ motion: '(prefers-reduced-motion: no-preference)', wide: '(min-width:1101px)' }, (ctx) => {
        const { motion, wide } = ctx.conditions as { motion: boolean; wide: boolean }
        if (!motion) {
          light(1)
          return
        }
        // the line follows the scroll on wide screens; on narrow ones it draws once
        if (wide) {
          gsap.fromTo(
            steps,
            { '--pp': 0 },
            {
              '--pp': 1,
              ease: 'none',
              scrollTrigger: { trigger: steps, start: 'top 78%', end: 'bottom 55%', scrub: 0.6 },
              onUpdate: () => light(+gsap.getProperty(steps, '--pp')),
            },
          )
        } else {
          ScrollTrigger.create({
            trigger: steps,
            start: 'top 80%',
            once: true,
            onEnter: () =>
              gsap.fromTo(steps, { '--pp': 0 }, { '--pp': 1, duration: 1.6, ease: 'power2.inOut', onUpdate: () => light(+gsap.getProperty(steps, '--pp')) }),
          })
        }
        gsap.from(sts, { y: 34, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.1, scrollTrigger: { trigger: steps, start: 'top 84%', once: true } })
      })
      return () => mm.revert()
    },
    { scope: ref },
  )

  return (
    <section ref={ref} className="blk sv-proc" id="process" aria-labelledby="process-heading" data-testid={testId}>
      <div className="wrap">
        <div className="ph">
          <div>
            <p className="eyebrow">How we work</p>
            <h2 className="disp" id="process-heading">
              Our process, from first call to launch.
            </h2>
          </div>
          <p className="lede">{lede ?? 'Five stages, the same on every project, with the time each one usually takes.'}</p>
        </div>
        <ol className="steps sv-5">
          {STEPS.map((s) => (
            <li className="st" key={s.title} data-testid="process-step">
              <span className="sv-dur" data-testid="process-duration">
                {s.duration}
              </span>
              <h3>
                {s.title}
              </h3>
              <em>{s.highlight}</em>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
