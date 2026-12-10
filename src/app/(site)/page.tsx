import { LocalBusinessSchema } from "@/components/seo";
import { HomePage } from "@/components/v2/home/home-page";

/*
 * The homepage (Dec 2026 redesign). No prices are shown here any more, so it
 * no longer reads the currency cookie and is rendered statically; /pricing
 * still resolves the visitor's currency on the server.
 */
export const dynamic = "force-static";

export default function Page() {
  return (
    <>
      <LocalBusinessSchema />
      <HomePage />
    </>
  );
}
