import { generatePageMetadata } from "@/lib/metadata";
import { WorkPage } from "@/components/v2/work/work-page";
import { WorkIndex } from "@/components/v2/work/work-index";
import { ContactSky } from "@/components/v2/home/contact-sky";

export const metadata = generatePageMetadata({
  title: "Web Development Portfolio & Case Studies",
  description:
    "Thirteen websites, online stores and apps for businesses in India and the UAE, made by our team in Kochi. Open any of them to see what we built.",
  path: "/portfolio",
  keywords: [
    "web development portfolio",
    "web design case studies India",
    "app development case study",
    "software development projects India",
  ],
});

export default function PortfolioPage() {
  return (
    <WorkPage id="index">
      <WorkIndex />
      <ContactSky />
    </WorkPage>
  );
}
