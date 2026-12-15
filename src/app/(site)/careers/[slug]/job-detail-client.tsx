'use client'

import { PageHead } from '@/components/v2/page/page-head'
import { ContactSky } from '@/components/v2/home/contact-sky'
import { SmartLink } from '@/components/v2/smart-link'
import { ArrowIcon } from '@/components/v2/icons'
import { JobRows } from '@/components/v2/careers/job-rows'
import { getJobListings, type JobDetail } from '@/lib/jobs'

/*
 * A job ad (Dec 2026 redesign). The head carries the role and a row of key
 * facts; the ad itself is long text in the kit's .prose, beside a sticky
 * panel with the facts again, the Apply button and why people join. Other
 * open roles follow. JSON-LD is rendered by page.tsx.
 */

interface JobDetailClientProps {
  job: JobDetail
  slug: string
  benefits: string[]
}

export function JobDetailClient({ job, slug, benefits }: JobDetailClientProps) {
  const others = getJobListings().filter((j) => j.slug !== slug)
  const apply = `/careers/${slug}/apply`

  return (
    <>
      <div data-testid="job-hero">
        <PageHead
          id="job-title"
          back={{ href: '/careers#positions', label: 'All open roles' }}
          eyebrow={`${job.department} role`}
          title={job.title}
          lede={`Join our ${job.department.toLowerCase()} team. ${job.type}, based in ${job.location}.`}
          actions={
            <>
              <SmartLink className="btn btn-pri" href={apply}>
                Apply now <ArrowIcon />
              </SmartLink>
              <SmartLink className="btn btn-line" href="#about-role-heading">
                Read the ad
              </SmartLink>
            </>
          }
        >
          <div className="wrap">
            <dl className="cr-facts" data-testid="job-meta">
              <div>
                <dt>Department</dt>
                <dd data-testid="job-department-badge">{job.department}</dd>
              </div>
              <div>
                <dt>Location</dt>
                <dd>{job.location}</dd>
              </div>
              <div>
                <dt>Type</dt>
                <dd>{job.type}</dd>
              </div>
              <div>
                <dt>Experience</dt>
                <dd>{job.experience}</dd>
              </div>
            </dl>
          </div>
        </PageHead>
      </div>

      <section className="blk" aria-labelledby="about-role-heading">
        <div className="wrap cr-job">
          <article className="prose">
            <div data-testid="job-description" className="rv">
              <h2 id="about-role-heading" style={{ scrollMarginTop: 110 }}>
                About this role
              </h2>
              {job.description.split('\n\n').map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
            </div>

            <div data-testid="job-requirements" className="rv">
              <h2>Requirements</h2>
              <ul>
                {job.requirements.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </div>

            <div data-testid="job-responsibilities" className="rv">
              <h2>Responsibilities</h2>
              <ul>
                {job.responsibilities.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </div>

            {job.techStack && job.techStack.length > 0 && (
              <div data-testid="job-tech-stack" className="rv">
                <h2>Tech stack</h2>
                <div className="tags">
                  {job.techStack.map((t) => (
                    <span key={t} data-testid="tech-badge">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="cr-end">
              <SmartLink className="btn btn-ink" href={apply}>
                Apply for this role <ArrowIcon />
              </SmartLink>
              <p>It takes a few minutes. We reply within a week.</p>
            </div>
          </article>

          <aside className="cr-panel" aria-labelledby="apply-panel-t">
            <h2 id="apply-panel-t">Ready to apply?</h2>
            <p>Submit your application and we&apos;ll get back to you within a week.</p>
            <SmartLink className="btn btn-pri" href={apply}>
              Apply now <ArrowIcon />
            </SmartLink>
            <dl>
              <div>
                <dt>Role</dt>
                <dd>{job.title}</dd>
              </div>
              <div>
                <dt>Location</dt>
                <dd>{job.location}</dd>
              </div>
              <div>
                <dt>Type</dt>
                <dd>{job.type}</dd>
              </div>
              <div>
                <dt>Experience</dt>
                <dd>{job.experience}</dd>
              </div>
            </dl>
            <div>
              <h3>Why join Invenex?</h3>
              <ul>
                {benefits.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
              <SmartLink className="more" href="/careers#benefits">
                Learn more about our benefits <ArrowIcon />
              </SmartLink>
            </div>
          </aside>
        </div>
      </section>

      {others.length > 0 && (
        <section className="blk" aria-labelledby="other-roles-t" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <div className="ph">
              <div>
                <p className="eyebrow">Also hiring</p>
                <h2 className="disp" id="other-roles-t">
                  Other open roles.
                </h2>
              </div>
              <SmartLink className="btn btn-line" href="/careers#positions">
                All careers <ArrowIcon />
              </SmartLink>
            </div>
            <JobRows jobs={others} filters={false} label="Other open roles" />
          </div>
        </section>
      )}

      <ContactSky />
    </>
  )
}
