import { generatePageMetadata } from "@/lib/metadata";
import { WorkPage } from "@/components/v2/work/work-page";
import { PageHead } from "@/components/v2/page/page-head";
import { LegalDoc, type LegalSection } from "@/components/v2/careers/legal-doc";

export const metadata = generatePageMetadata({
  title: "Privacy Policy",
  description:
    "Privacy Policy for Invenex Solutions. Learn how we collect, use, and protect your personal information.",
  path: "/privacy",
});

// The policy text is word for word from the previous page; only the layout changed.
const SECTIONS: LegalSection[] = [
  {
    id: "information-we-collect",
    n: "1",
    title: "Information We Collect",
    body: (
      <p>
        We collect information you provide directly when you use our contact
        forms, subscribe to newsletters, or communicate with us. This may
        include your name, email address, phone number, and project details.
      </p>
    ),
  },
  {
    id: "how-we-use-your-information",
    n: "2",
    title: "How We Use Your Information",
    body: (
      <p>
        We use the information we collect to respond to your inquiries,
        provide our services, improve our website, and communicate updates
        about our services.
      </p>
    ),
  },
  {
    id: "data-protection",
    n: "3",
    title: "Data Protection",
    body: (
      <p>
        We implement appropriate technical and organizational measures to
        protect your personal data against unauthorized access, alteration,
        disclosure, or destruction.
      </p>
    ),
  },
  {
    id: "contact-us",
    n: "4",
    title: "Contact Us",
    body: (
      <p>
        If you have questions about this Privacy Policy, please contact us at{" "}
        <a href="mailto:hello@invenexsolutions.com">hello@invenexsolutions.com</a>.
      </p>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <WorkPage id="privacy">
      <div className="cr-small">
        <PageHead
          id="privacy-title"
          eyebrow="Legal"
          title="Privacy Policy"
          lede={
            <>
              <strong>Last updated:</strong> February 2026
            </>
          }
        />
        <LegalDoc sections={SECTIONS} label="Privacy Policy" />
      </div>
    </WorkPage>
  );
}
