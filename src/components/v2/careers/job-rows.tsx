'use client'

import { useMemo, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { useGSAP } from '@gsap/react'
import { SmartLink } from '../smart-link'
import { ArrowIcon } from '../icons'
import type { JobListing } from '@/lib/jobs'

/*
 * Open roles as a list of rows: department, title, place, level and stack,
 * one link per role. With `filters`, a row of department buttons sits above
 * (the same departments and counts as before); each change of filter brings
 * the new rows in with a short rise. Under reduced motion they just appear.
 */
const DEPARTMENTS = ['All', 'Engineering', 'Design', 'Marketing', 'Operations']

export function JobRows({ jobs, filters = true, label = 'Open roles' }: { jobs: JobListing[]; filters?: boolean; label?: string }) {
  const [active, setActive] = useState('All')
  const list = useRef<HTMLDivElement>(null)
  const first = useRef(true)

  const counts = useMemo(() => {
    const c: Record<string, number> = { All: jobs.length }
    DEPARTMENTS.forEach((d) => {
      if (d !== 'All') c[d] = jobs.filter((j) => j.department === d).length
    })
    return c
  }, [jobs])

  const shown = active === 'All' ? jobs : jobs.filter((j) => j.department === active)

  useGSAP(
    () => {
      if (first.current) {
        first.current = false
        return
      }
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.cr-jobs > li, .cr-empty', { y: 24, opacity: 0, duration: 0.8, ease: 'expo.out', stagger: 0.06, clearProps: 'all' })
      })
      return () => mm.revert()
    },
    { scope: list, dependencies: [active] },
  )

  return (
    <div ref={list}>
      {filters && (
        <div className="cr-filters" role="group" aria-label="Filter jobs by department">
          {DEPARTMENTS.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setActive(d)}
              data-active={active === d}
              aria-pressed={active === d}
            >
              {d}
              <small>{counts[d] ?? 0}</small>
            </button>
          ))}
        </div>
      )}

      {shown.length > 0 ? (
        <ul className="cr-jobs" aria-label={label}>
          {shown.map((job) => (
            <li key={job.id}>
              <SmartLink className="cr-row" href={`/careers/${job.slug}`}>
                <div className="cr-row-in" data-testid="job-card">
                  <span className="dept" data-testid="job-department">
                    {job.department}
                  </span>
                  <h3>{job.title}</h3>
                  <span className="loc" data-testid="job-location">
                    <small>Location</small>
                    {job.location}
                  </span>
                  <span className="exp" data-testid="job-experience">
                    <small>Level</small>
                    {job.experience}
                  </span>
                  {job.techStack && job.techStack.length > 0 && (
                    <span className="stk">
                      {job.techStack.map((t) => (
                        <span key={t} data-testid="job-tech-tag">
                          {t}
                        </span>
                      ))}
                    </span>
                  )}
                  <span className="go" aria-hidden="true">
                    <ArrowIcon />
                  </span>
                </div>
              </SmartLink>
            </li>
          ))}
        </ul>
      ) : (
        <div className="cr-empty" data-testid="job-listings-empty" role="status">
          <p>No open positions in {active} at the moment.</p>
          <span>Check back soon or explore other departments.</span>
        </div>
      )}
    </div>
  )
}
