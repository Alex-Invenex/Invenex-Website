import { test, expect } from '@playwright/test';

// The redesigned homepage (redesign project 1). Section-level detail lives in
// v2-hero.spec.ts and v2-home-sections.spec.ts; this is the page-level smoke test.
test.describe('Homepage', () => {
  test.beforeEach(async ({ page }) => {
    // skip the first-visit loader
    await page.addInitScript(() => sessionStorage.setItem('inx-pre', '1'));
    await page.goto('/');
  });

  test('leads with the headline and two calls to action', async ({ page }) => {
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Websites, online stores and apps, designed and built in Kochi.'
    );
    const hero = page.locator('#pin');
    await expect(hero.getByRole('link', { name: 'Start a project' }).last()).toHaveAttribute('href', '#contact');
    await expect(hero.getByRole('link', { name: 'See our work' })).toHaveAttribute('href', '#work');
  });

  test('shows the logo and the main links in the hero nav', async ({ page, isMobile }) => {
    const nav = page.locator('#pin header.nav');
    await expect(nav.getByRole('link', { name: 'Invenex Solutions home' })).toBeVisible();
    if (isMobile) {
      await expect(nav.locator('.menu')).toBeVisible();
    } else {
      for (const name of ['Work', 'Products', 'Process', 'Careers']) {
        await expect(nav.getByRole('link', { name, exact: true })).toBeVisible();
      }
    }
  });

  test('has every section in order', async ({ page }) => {
    const ids = await page.locator('.v2-page section[id]').evaluateAll((els) => els.map((e) => e.id));
    expect(ids).toEqual(['pin', 'featured', 'work', 'services', 'products', 'process', 'voices', 'reviews', 'reels', 'contact']);
    for (const name of [
      'Featured projects',
      'More work for teams in India and the UAE.',
      'Four things, done properly.',
      'We build our own software too.',
      'From first call to launch day, and after.',
      'In their own words.',
      'Rated 5.0 on Google.',
      'Short films from the studio.',
      'Have a project in mind? Tell us about it.',
    ]) {
      await expect(page.getByRole('heading', { level: 2, name })).toHaveCount(1);
    }
  });

  test('shows no prices', async ({ page }) => {
    await expect(page.locator('.v2-page')).not.toContainText(/₹|AED|\$\d|per month/);
  });

  test('has the footer with company info and social links', async ({ page }) => {
    const footer = page.locator('footer.v2-foot');
    await expect(footer).toContainText('Invenex');
    await expect(footer.locator('a[href*="instagram"], a[href*="linkedin"]').first()).toBeAttached();
  });
});
