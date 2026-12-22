import { SiteNav } from "@/components/v2/shell/site-nav";
import { SiteFooter } from "@/components/v2/shell/site-footer";
import "./v2.css";
import "./v2-bridge.css";
import "./v2-site.css";
import "./v2-work.css";
import "./v2-inner.css";
import "./v2-services.css";
import "./v2-products.css";
import "./v2-contact.css";
import "./v2-careers.css";
import "./v2-mobile.css";
import "./v2-home.css";
import { WhatsAppButton } from "@/components/ui/whatsapp-button";
import { SkipLink } from "@/components/accessibility";
import {
  PageTransitionProvider,
  TransitionOverlay,
} from "@/components/transitions";
import { Loader } from "@/components/v2/shell/loader";
import { ToastProvider } from "@/components/ui/toast";
import { LenisProvider } from "@/components/providers/lenis-provider";
import { RouteScrollCleanup } from "@/components/providers/route-scroll-cleanup";

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ToastProvider>
      <Loader />

      <PageTransitionProvider exitDuration={300} enterDuration={400}>
        <TransitionOverlay />

        {/* Skip Link for Accessibility - WCAG 2.1 AA SC 2.4.1 */}
        <SkipLink />

        <SiteNav variant="bar" />

        <LenisProvider>
          <main id="main-content" tabIndex={-1} className="outline-none">
            <RouteScrollCleanup>{children}</RouteScrollCleanup>
          </main>
        </LenisProvider>

        <SiteFooter />

        {/* Floating WhatsApp Button - visible on all pages */}
        <WhatsAppButton />
      </PageTransitionProvider>
    </ToastProvider>
  );
}
