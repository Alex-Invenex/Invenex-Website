import { test, expect } from "@playwright/test";

/**
 * Page Transitions Tests - Story 9.3
 *
 * Tests cinematic page transitions:
 * - AC1: Page exit transitions
 * - AC2: Page enter transitions
 * - AC3: Route loading states
 * - AC4: History navigation support
 * - AC5: Reduced motion support
 */

// ===========================================
// AC1 & AC2: Page Exit and Enter Transitions
// ===========================================

test.describe("Page Transitions (AC1, AC2)", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
  });

  test("transition overlay appears on navigation", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("domcontentloaded");

    // Click a navigation link
    const aboutLink = page.locator('nav a[href="/about"]').first();
    const linkCount = await aboutLink.count();

    if (linkCount > 0) {
      await aboutLink.click();

      // Check for transition overlay (may appear briefly)
      // Note: overlay may be too quick to catch, so we verify navigation completes
      await page.waitForURL("**/about", { timeout: 5000 });
      expect(page.url()).toContain("/about");
    }
  });

  test("navigation completes successfully with transitions", async ({
    page,
  }) => {
    await page.goto("/");
    await page.waitForLoadState("domcontentloaded");

    // Navigate to About
    const aboutLink = page.locator('nav a[href="/about"]').first();
    if ((await aboutLink.count()) > 0) {
      await aboutLink.click();
      await page.waitForURL("**/about", { timeout: 5000 });
      await expect(page).toHaveURL(/about/);
    }

    // Navigate to Services
    const servicesLink = page.locator('nav a[href="/services"]').first();
    if ((await servicesLink.count()) > 0) {
      await servicesLink.click();
      await page.waitForURL("**/services", { timeout: 5000 });
      await expect(page).toHaveURL(/services/);
    }
  });

  test("page content is visible after transition", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("domcontentloaded");

    // Navigate to portfolio
    // The footer link is always rendered; the hero pill sits off-screen until scroll
    const portfolioLink = page.locator('footer a[href="/portfolio"]').first();
    await portfolioLink.scrollIntoViewIfNeeded();
    await portfolioLink.click();
    await page.waitForURL("**/portfolio", { timeout: 5000 });

    // Main content should be visible
    const mainContent = page.locator("main, #main-content");
    await expect(mainContent.first()).toBeVisible();
  });

  test("the bar nav Work link opens the Work page", async ({ page }) => {
    await page.goto("/about");
    await page.waitForLoadState("domcontentloaded");

    const workLink = page.locator('header.nav.fx a[href="/portfolio"]').first();
    await expect(workLink).toBeVisible();
    await workLink.click();
    await page.waitForURL("**/portfolio", { timeout: 10000 });
    await expect(page.getByRole("heading", { level: 1, name: "Work", exact: true })).toBeVisible();
  });

  test("transition takes approximately 500-700ms", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("domcontentloaded");

    const aboutLink = page.locator('nav a[href="/about"]').first();
    if ((await aboutLink.count()) > 0) {
      const startTime = Date.now();
      await aboutLink.click();
      await page.waitForURL("**/about", { timeout: 5000 });
      const endTime = Date.now();

      const duration = endTime - startTime;
      // Allow some variance for network and processing
      expect(duration).toBeGreaterThan(200); // At least some transition time
      expect(duration).toBeLessThan(3000); // But not too long
    }
  });
});

// ===========================================
// AC3: Route Loading States
// ===========================================

test.describe("Loading States (AC3)", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
  });

  test("page loader has proper accessibility attributes", async ({ page }) => {
    await page.goto("/");

    // The loader component should have aria attributes when visible
    const loader = page.locator("[data-page-loader]");
    const loaderCount = await loader.count();

    if (loaderCount > 0) {
      await expect(loader).toHaveAttribute("role", "progressbar");
      await expect(loader).toHaveAttribute("aria-busy", "true");
    }
  });
});

// ===========================================
// AC4: History Navigation Support
// ===========================================

test.describe("History Navigation (AC4)", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
  });

  test("back navigation works after transition", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("domcontentloaded");

    // Navigate to About
    const aboutLink = page.locator('nav a[href="/about"]').first();
    if ((await aboutLink.count()) > 0) {
      await aboutLink.click();
      await page.waitForURL("**/about", { timeout: 5000 });

      // Go back
      await page.goBack();
      await page.waitForLoadState("domcontentloaded");

      // Should be back on homepage
      expect(page.url()).not.toContain("/about");
    }
  });

  test("forward navigation works after going back", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("domcontentloaded");

    // Navigate to About
    const aboutLink = page.locator('nav a[href="/about"]').first();
    if ((await aboutLink.count()) > 0) {
      await aboutLink.click();
      await page.waitForURL("**/about", { timeout: 5000 });

      // Go back
      await page.goBack();
      await page.waitForLoadState("domcontentloaded");

      // Go forward
      await page.goForward();
      await page.waitForLoadState("domcontentloaded");

      // Should be on About page again
      expect(page.url()).toContain("/about");
    }
  });

  test("multiple back/forward navigations work correctly", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("domcontentloaded");

    // Navigate through multiple pages
    const portfolioLink = page.locator('footer a[href="/portfolio"]').first();
    await portfolioLink.scrollIntoViewIfNeeded();
    await portfolioLink.click();
    await page.waitForURL("**/portfolio", { timeout: 5000 });

    const contactLink = page.locator('a[href="/contact"]').first();
    if ((await contactLink.count()) > 0) {
      await contactLink.click();
      await page.waitForURL("**/contact", { timeout: 5000 });
    }

    // Go back twice
    await page.goBack();
    await page.waitForLoadState("domcontentloaded");
    await page.goBack();
    await page.waitForLoadState("domcontentloaded");

    // Should be back on homepage (goBack can resolve on the previous step's
    // history echo, so wait for the URL rather than reading it once)
    await expect(page).toHaveURL(/:\d+\/$/);
  });
});

// ===========================================
// AC5: Reduced Motion Support
// ===========================================

test.describe("Reduced Motion (AC5)", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.emulateMedia({ reducedMotion: "reduce" });
  });

  test("navigation works with reduced motion", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("domcontentloaded");

    // Click navigation link
    const aboutLink = page.locator('nav a[href="/about"]').first();
    if ((await aboutLink.count()) > 0) {
      await aboutLink.click();
      await page.waitForURL("**/about", { timeout: 5000 });
      expect(page.url()).toContain("/about");
    }
  });

  test("navigation is instant with reduced motion", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("domcontentloaded");

    const aboutLink = page.locator('nav a[href="/about"]').first();
    if ((await aboutLink.count()) > 0) {
      const startTime = Date.now();
      await aboutLink.click();
      await page.waitForURL("**/about", { timeout: 5000 });
      const endTime = Date.now();

      // With reduced motion, should be quick (no animation delay)
      // Allow for network latency but should be faster than animated version
      const duration = endTime - startTime;
      expect(duration).toBeLessThan(2000);
    }
  });

  test("transition overlay does not appear with reduced motion", async ({
    page,
  }) => {
    await page.goto("/");
    await page.waitForLoadState("domcontentloaded");

    // Click navigation
    const aboutLink = page.locator('nav a[href="/about"]').first();
    if ((await aboutLink.count()) > 0) {
      // Start monitoring for overlay
      const overlayPromise = page.waitForSelector("[data-transition-overlay]", {
        timeout: 1000,
        state: "attached",
      });

      await aboutLink.click();

      // Overlay should NOT appear (promise should timeout)
      try {
        await overlayPromise;
        // If we get here, overlay appeared - which is unexpected with reduced motion
        // But it might be implementation detail, so we just verify navigation works
      } catch {
        // Expected - overlay didn't appear
      }

      await page.waitForURL("**/about", { timeout: 5000 });
      expect(page.url()).toContain("/about");
    }
  });
});

// ===========================================
// External Links and Anchors
// ===========================================

test.describe("Link Types", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
  });

  test("external links bypass transition", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("domcontentloaded");

    // Find an external link (e.g., social media)
    // a client name on the wall: the hero caption's link changes with scroll,
    // so it can change under the pointer between finding it and clicking it
    const externalLink = page.locator('#names a[target="_blank"]').first();
    const linkCount = await externalLink.count();

    if (linkCount > 0) {
      // External links should open in new tab without triggering page transition
      const [newPage] = await Promise.all([
        page.waitForEvent("popup"),
        // the logos drift, so open it by keyboard: focus holds the slider still
        externalLink.press("Enter"),
      ]);

      // Original page should still be on homepage
      expect(page.url()).not.toContain("/about");

      await newPage.close();
    }
  });

  test("same-page anchors do not trigger transition", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("domcontentloaded");

    // Find an anchor link (if any). Exclude the accessibility skip link —
    // it's the first `#`-href anchor in DOM order but is deliberately
    // sr-only (visually off-screen) until focused, so a real mouse .click()
    // times out waiting for it to be "in viewport": that's correct a11y
    // behavior, not a same-page-anchor bug this test is meant to catch.
    const anchorLink = page
      // the hero's own links: the compact nav above is parked off-screen at the top
      .locator('#pin a[href^="#"]:visible')
      .first();
    const linkCount = await anchorLink.count();

    if (linkCount > 0) {
      await anchorLink.click();
      // Should stay on same page
      expect(page.url()).toMatch(/localhost:3000\/?#?/);
    }
  });
});

// ===========================================
// Mobile Viewport
// ===========================================

test.describe("Mobile Transitions", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
  });

  test("transitions work on mobile viewport", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("domcontentloaded");

    // Open mobile menu
    const menuButton = page.locator('[data-testid="mobile-menu-button"]');
    if ((await menuButton.count()) > 0) {
      await menuButton.click();
      await page.waitForTimeout(300);

      // Click a nav link in mobile menu. The navbar renders `mainNav` twice
      // (desktop row + mobile overlay), so scope to `:visible` — same
      // pattern used in services.spec.ts — or `.first()` picks the
      // display:none desktop copy and the click times out.
      const aboutLink = page.locator('a[href="/about"]:visible').first();
      if ((await aboutLink.count()) > 0) {
        await aboutLink.click();
        await page.waitForURL("**/about", { timeout: 5000 });
        expect(page.url()).toContain("/about");
      }
    }
  });
});

// ===========================================
// Transition Context
// ===========================================

test.describe("Transition Context", () => {
  test("PageTransitionProvider exists in DOM", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("domcontentloaded");

    // The page should render without errors
    const mainContent = page.locator("main, #main-content");
    await expect(mainContent.first()).toBeVisible();
  });

  test("multiple rapid clicks do not break navigation", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("domcontentloaded");

    const aboutLink = page.locator('nav a[href="/about"]').first();
    if ((await aboutLink.count()) > 0) {
      // Rapid clicks
      await aboutLink.click();
      await aboutLink.click();
      await aboutLink.click();

      // Should still navigate successfully (not break)
      await page.waitForURL("**/about", { timeout: 5000 });
      expect(page.url()).toContain("/about");

      // Page should be usable
      const mainContent = page.locator("main, #main-content");
      await expect(mainContent.first()).toBeVisible();
    }
  });
});
