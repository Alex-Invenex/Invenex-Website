"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { getLenis } from "@/lib/v2/scroll";

export interface PricingSection {
  id: string;
  label: string;
}

/**
 * The map for a long page.
 *
 * `/pricing` publishes six separate price sheets; without a map it is a
 * single unbroken scroll and a visitor who came for the app prices has to
 * hunt for them. The bar sticks under the site nav, scrolls sideways on a
 * phone, and marks where the reader currently is. Anything passed as children
 * (the currency switch) sits at its right end, so it stays in reach while the
 * reader compares.
 *
 * It must be a direct child of the box that holds every section: sticky
 * elements only stick inside their parent.
 */
export function PricingSectionNav({
  sections,
  className,
  children,
}: {
  sections: PricingSection[];
  className?: string;
  children?: ReactNode;
}) {
  const [active, setActive] = useState(sections[0]?.id ?? "");
  const scrollerRef = useRef<HTMLDivElement>(null);
  const chipRefs = useRef<Record<string, HTMLAnchorElement | null>>({});

  useEffect(() => {
    const targets = sections
      .map((section) => document.getElementById(section.id))
      .filter((node): node is HTMLElement => node !== null);
    if (targets.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        // The section occupying the middle band of the viewport wins.
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: 0 }
    );

    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, [sections]);

  // Keep the active chip in view on a phone, by moving the bar's own scroll
  // offset only, never the page's.
  useEffect(() => {
    const scroller = scrollerRef.current;
    const chip = chipRefs.current[active];
    if (!scroller || !chip) return;
    if (scroller.scrollWidth <= scroller.clientWidth + 1) return;

    const scrollerBox = scroller.getBoundingClientRect();
    const chipBox = chip.getBoundingClientRect();
    const delta =
      chipBox.left - scrollerBox.left - (scrollerBox.width - chipBox.width) / 2;
    scroller.scrollTo({
      left: scroller.scrollLeft + delta,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  }, [active]);

  return (
    <div className={cn("pc-nav", className)}>
      <div className="pc-bar">
        <nav aria-label="Pricing sections" className="pc-map">
          <div ref={scrollerRef} data-hscroll className="pc-chips">
            {sections.map((section) => {
              const isActive = section.id === active;
              return (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  ref={(node) => {
                    chipRefs.current[section.id] = node;
                  }}
                  onClick={(event) => {
                    // Modifier clicks belong to the browser (new tab/window).
                    if (event.metaKey || event.ctrlKey || event.shiftKey) {
                      return;
                    }
                    const target = document.getElementById(section.id);
                    if (!target) return;
                    event.preventDefault();
                    scrollToSection(target);
                    // A scripted scroll moves the viewport but not the
                    // sequential-focus starting point; move it too, so Tab
                    // continues into the section the reader asked for.
                    target.setAttribute("tabindex", "-1");
                    target.focus({ preventScroll: true });
                    history.replaceState(null, "", `#${section.id}`);
                    setActive(section.id);
                  }}
                  aria-current={isActive ? "true" : undefined}
                  className={cn("pc-chip", isActive && "on")}
                >
                  {section.label}
                </a>
              );
            })}
          </div>
        </nav>
        {children && <div className="pc-tools">{children}</div>}
      </div>
    </div>
  );
}

/** Site nav (~62px) + this bar (~62px) + a little air. */
const SCROLL_OFFSET = 150;

/**
 * Scrolls the page to a section. The href is a real `#anchor`, so it works
 * with JavaScript off; with it, Lenis (desktop) or the native scroller
 * (touch, reduced motion) takes the page there under the sticky bars.
 */
function scrollToSection(target: HTMLElement): void {
  const lenis = getLenis();
  if (lenis) {
    lenis.scrollTo(target, { offset: -SCROLL_OFFSET, duration: 1.1 });
    return;
  }
  const destination =
    target.getBoundingClientRect().top + window.scrollY - SCROLL_OFFSET;
  window.scrollTo({
    top: destination,
    behavior: prefersReducedMotion() ? "auto" : "smooth",
  });
}

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return true;
  if (typeof window.matchMedia !== "function") return true;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
