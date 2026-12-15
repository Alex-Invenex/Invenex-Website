import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ApplicationForm } from '@/components/forms/application-form';
import { getJobBySlug, getAllJobSlugs } from '@/lib/jobs';
import { WorkPage } from '@/components/v2/work/work-page';
import { PageHead } from '@/components/v2/page/page-head';
import { SmartLink } from '@/components/v2/smart-link';
import { ArrowIcon } from '@/components/v2/icons';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getAllJobSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const job = getJobBySlug(slug);

  if (!job) {
    return { title: 'Job Not Found' };
  }

  return {
    title: `Apply for ${job.title} - Careers`,
    description: `Submit your application for ${job.title} at Invenex Solutions. Join our team in ${job.location}.`,
  };
}

/*
 * Apply (Dec 2026 redesign): a short head, the form in the kit's fields and
 * a panel that keeps the role's facts in view.
 */
export default async function ApplyPage({ params }: PageProps) {
  const { slug } = await params;
  const job = getJobBySlug(slug);

  if (!job) {
    notFound();
  }

  return (
    <WorkPage id={`apply-${slug}`}>
      <div className="cr-small">
        <PageHead
          id="apply-heading"
          back={{ href: `/careers/${slug}`, label: `Back to ${job.title}` }}
          eyebrow="Apply"
          title={<>Apply for {job.title}</>}
          lede="Fill out the form below to submit your application. It takes a few minutes."
        />
      </div>

      <section className="blk" aria-label="Application form" style={{ paddingTop: 'clamp(48px,5vw,80px)' }}>
        <div className="wrap cr-apply">
          <ApplicationForm jobSlug={slug} jobTitle={job.title} />

          <aside className="cr-panel" aria-labelledby="apply-role-t">
            <h2 id="apply-role-t">{job.title}</h2>
            <dl>
              <div>
                <dt>Department</dt>
                <dd>{job.department}</dd>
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
              <h3>What happens next</h3>
              <ul>
                <li>We review your application and resume.</li>
                <li>We get back to you within a week.</li>
              </ul>
              <SmartLink className="more" href={`/careers/${slug}`}>
                Read the full job ad <ArrowIcon />
              </SmartLink>
            </div>
          </aside>
        </div>
      </section>
    </WorkPage>
  );
}
