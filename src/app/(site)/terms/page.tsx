import { generatePageMetadata } from "@/lib/metadata";
import { WorkPage } from "@/components/v2/work/work-page";
import { PageHead } from "@/components/v2/page/page-head";
import { LegalDoc, type LegalSection } from "@/components/v2/careers/legal-doc";

export const metadata = generatePageMetadata({
  title: "Terms of Service",
  description:
    "Terms of Service for Invenex Solutions. Read our terms and conditions for using our website and services.",
  path: "/terms",
});

// The terms are word for word from the previous page; only the layout changed.
const SECTIONS: LegalSection[] = [
  {
    id: "acceptance-of-terms",
    n: "1",
    title: "Acceptance of Terms",
    body: (
      <p>
        By accessing and using the Invenex Solutions website, you accept and
        agree to be bound by these Terms of Service. If you do not agree to
        these terms, please do not use our website.
      </p>
    ),
  },
  {
    id: "services",
    n: "2",
    title: "Services",
    body: (
      <p>
        Invenex Solutions provides web development, mobile app development,
        platform development, and digital strategy services. Specific terms
        for individual projects are outlined in separate agreements.
      </p>
    ),
  },
  {
    id: "intellectual-property",
    n: "3",
    title: "Intellectual Property",
    body: (
      <p>
        All content on this website, including text, graphics, logos, and
        software, is the property of Invenex Solutions and is protected by
        applicable intellectual property laws.
      </p>
    ),
  },
  {
    id: "limitation-of-liability",
    n: "4",
    title: "Limitation of Liability",
    body: (
      <p>
        Invenex Solutions shall not be liable for any indirect, incidental,
        or consequential damages arising from the use of our website or
        services.
      </p>
    ),
  },
  {
    id: "contact",
    n: "5",
    title: "Contact",
    body: (
      <p>
        For questions about these Terms of Service, contact us at{" "}
        <a href="mailto:hello@invenexsolutions.com">hello@invenexsolutions.com</a>.
      </p>
    ),
  },
];

export default function TermsPage() {
  return (
    <WorkPage id="terms">
      <div className="cr-small">
        <PageHead
          id="terms-title"
          eyebrow="Legal"
          title="Terms of Service"
          lede={
            <>
              <strong>Last updated:</strong> February 2026
            </>
          }
        />
        <LegalDoc sections={SECTIONS} label="Terms of Service" />
      </div>
    </WorkPage>
  );
}
