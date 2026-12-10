"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * RouteScrollCleanup - Kills all GSAP ScrollTrigger instances on route change.
 *
 * GSAP ScrollTrigger's `pin: true` wraps elements in a `pin-spacer` div,
 * modifying the DOM tree outside React's knowledge. When React navigates
 * (client-side) and tries to reconcile/unmount the old page, it can't find
 * nodes that GSAP reparented, causing:
 *   "NotFoundError: Failed to execute 'removeChild' on 'Node'"
 *
 * This component:
 * 1. Detects route changes via `usePathname()`
 * 2. Synchronously kills ScrollTrigger instances whose elements left the
 *    page (which unwraps their pins); live ones (new page, footer) stay
 * 3. Uses `key={pathname}` to force full unmount/remount, ensuring
 *    `useGSAP` cleanup runs in the correct order
 */
/** Kills triggers whose element has left the page, or that asked for an element that was never there. */
function sweep() {
  ScrollTrigger.getAll().forEach((t) => {
    const el = (t.trigger ?? t.pin) as Element | undefined;
    if (el ? !el.isConnected : "trigger" in t.vars) t.kill();
  });
}

export function RouteScrollCleanup({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const prevPathname = useRef(pathname);

  useLayoutEffect(() => {
    if (prevPathname.current !== pathname) {
      prevPathname.current = pathname;

      // Only triggers left behind by the old page: their elements are gone.
      // Killing every trigger (and after an async import, as this used to)
      // also killed the new page's and the persistent footer's triggers.
      sweep();

      // Triggers that survive (the footer's) were measured on the old page;
      // re-measure once the new page has laid out.
      const raf = requestAnimationFrame(() => ScrollTrigger.refresh());

      // Older sections create their triggers after an async import; if the
      // visitor has already left, those arrive pointing at nothing and would
      // stay forever. Keep sweeping each frame for a short while.
      const until = performance.now() + 2000;
      let loop = 0;
      const tick = () => {
        sweep();
        if (performance.now() < until) loop = requestAnimationFrame(tick);
      };
      loop = requestAnimationFrame(tick);
      return () => {
        cancelAnimationFrame(raf);
        cancelAnimationFrame(loop);
      };
    }
  }, [pathname]);

  return <div key={pathname}>{children}</div>;
}
