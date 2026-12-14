import { generatePageMetadata } from "@/lib/metadata";
import { AboutClient } from "./about-client";
import { WorkPage } from "@/components/v2/work/work-page";

export const metadata = generatePageMetadata({
  title: "About Our Software Company in Kerala",
  description:
    "Invenex Solutions is a software development company based in Koratty, Thrissur, Kerala. We publish our prices and run our own product, CaterFlow. Meet the team building web, mobile and platform products for clients in India and the UAE.",
  path: "/about",
  keywords: [
    "software company in Kerala",
    "IT company Thrissur",
    "web development agency India",
    "about Invenex Solutions",
  ],
});

export default function AboutPage() {
  return (
    <WorkPage id="about">
      <AboutClient />
    </WorkPage>
  );
}
