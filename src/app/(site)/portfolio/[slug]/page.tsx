import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WORK_CASES, caseBySlug, nextCase, heroShot, type WorkType } from "@/lib/v2/work-data";
import { getSiteUrl } from "@/lib/metadata";
import { BreadcrumbSchema, CreativeWorkSchema } from "@/components/seo";
import { WorkPage } from "@/components/v2/work/work-page";
import { CaseHero } from "@/components/v2/work/case-hero";
import { CaseBody } from "@/components/v2/work/case-body";
import { NextProject } from "@/components/v2/work/next-project";
import { ContactSky } from "@/components/v2/home/contact-sky";

interface PageProps {
  params: Promise<{ slug: string }>;
}

/** The phrase people search for, so titles carry the service and not only the client name. */
const TERM: Record<WorkType, string> = {
  web: "Website Development",
  shop: "Ecommerce Development",
  app: "Mobile App Development",
};

export const dynamicParams = false;

export function generateStaticParams() {
  return WORK_CASES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const c = caseBySlug(slug);
  if (!c) return { title: "Project Not Found" };

  const siteUrl = getSiteUrl();
  const url = `${siteUrl}/portfolio/${slug}`;
  const ogImage = `${siteUrl}${heroShot(c)}`;
  const title = `${c.name} — ${TERM[c.type]} Case Study`;
  const description = `${c.excerpt} ${
    c.tech?.length ? `Built by Invenex Solutions with ${c.tech.slice(0, 3).join(", ")}.` : "Designed and built by Invenex Solutions."
  }`;

  return {
    title,
    description,
    alternates: { canonical: url, languages: { "en-IN": url, "x-default": url } },
    openGraph: { title, description, url, type: "article", images: [{ url: ogImage, width: 1600, height: c.feat ? 895 : 1000, alt: c.name }] },
    twitter: { title, description, images: [ogImage] },
  };
}

export default async function CaseStudyPage({ params }: PageProps) {
  const { slug } = await params;
  const c = caseBySlug(slug);
  if (!c) notFound();

  return (
    <>
      <CreativeWorkSchema name={c.name} description={c.excerpt} slug={slug} client={c.name} image={`${getSiteUrl()}${heroShot(c)}`} />
      <BreadcrumbSchema
        items={[
          { name: "Work", path: "/portfolio" },
          { name: c.name, path: `/portfolio/${slug}` },
        ]}
      />
      <WorkPage id={slug}>
        <CaseHero c={c} />
        <CaseBody c={c} />
        <NextProject c={nextCase(slug)} />
        <ContactSky />
      </WorkPage>
    </>
  );
}
