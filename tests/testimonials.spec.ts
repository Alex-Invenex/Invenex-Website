import { test, expect } from "@playwright/test";

// The redesigned homepage testimonials ("In their own words."): one quote at a
// time with client tabs. Tab behaviour is covered in v2-home-sections.spec.ts;
// this file keeps the content checks: real names, and quotes that match the
// client's case study word for word.
test.describe("Testimonials", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => sessionStorage.setItem("inx-pre", "1"));
    await page.goto("/");
    await page.locator("#voices").scrollIntoViewIfNeeded();
  });

  test("shows the section with one tab per client", async ({ page }) => {
    const section = page.locator("#voices");
    await expect(section.getByRole("heading", { level: 2 })).toHaveText("In their own words.");
    await expect(section.getByRole("tab")).toHaveCount(3);
    await expect(page.locator("#vq")).toHaveAttribute("role", "tabpanel");
  });

  for (const [tab, slug] of [
    ["La Mirage", "la-mirage"],
    ["CoolTech International", "cooltech-international"],
  ] as const) {
    test(`${tab} quote matches its case study word for word`, async ({ page }) => {
      await page.getByRole("tab", { name: tab }).click();
      const quote = (await page.locator("#vqt").innerText()).replace(/[“”]/g, "").trim();
      const name = (await page.locator("#vqc b").innerText()).trim();
      expect(quote.length).toBeGreaterThan(40);
      await page.goto(`/portfolio/${slug}`);
      await expect(page.locator("main")).toContainText(quote);
      await expect(page.locator("main")).toContainText(name);
    });
  }
});
