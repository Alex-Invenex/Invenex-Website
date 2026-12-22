import type { Metadata } from "next";
import SiteLayout from "./(site)/layout";
import { PageHead } from "@/components/v2/page/page-head";
import { SmartLink } from "@/components/v2/smart-link";
import { ArrowIcon } from "@/components/v2/icons";
import { StudioFan } from "@/components/v2/page/studio-fan";

export const metadata: Metadata = { title: "Page not found" };

// Unknown addresses land outside the (site) group, so the page brings the site's shell with it.
export default function NotFound() {
  return (
    <SiteLayout>
      <div className="v2 v2-page">
        <PageHead
          eyebrow="Error 404"
          title={
            <>
              This page <em>isn&apos;t here.</em>
            </>
          }
          lede="The link may be old, or the address may have a typo. Everything on the site is one click away from the homepage."
          actions={
            <>
              <SmartLink className="btn btn-pri" href="/">
                Back to the homepage <ArrowIcon />
              </SmartLink>
              <SmartLink className="btn btn-line" href="/portfolio">
                See our work
              </SmartLink>
            </>
          }
        >
          <StudioFan keys={["ahazz", "lamirage", "rootmade", "belljem", "alshahama"]} />
        </PageHead>
      </div>
    </SiteLayout>
  );
}
