import { test, expect } from '@playwright/test';

test.describe('About page', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => sessionStorage.setItem('inx-pre', '1'));
    await page.goto('/about');
  });

  test.describe('Content', () => {
    test('opens with the studio headline and both calls to action', async ({ page }) => {
      const h1 = page.getByRole('heading', { level: 1 });
      await expect(h1).toBeVisible();
      await expect(h1).toContainText(/We build software for businesses/i);
      await expect(page.locator('.ihead').getByRole('link', { name: /See our work/i })).toHaveAttribute('href', '/portfolio');
      await expect(page.locator('.ihead').getByRole('link', { name: /See pricing/i })).toHaveAttribute('href', '/pricing');
    });

    test('shows the company story', async ({ page }) => {
      await expect(page.getByRole('heading', { name: /our story/i })).toBeAttached();
      await expect(page.getByText(/running software businesses of our own/i).first()).toBeAttached();
    });

    test('shows the four values', async ({ page }) => {
      await expect(page.getByRole('heading', { name: /Four things we hold to/i })).toBeVisible();
      for (const v of ['We publish our prices', 'We run our own software', 'We say no', 'We stay after launch']) {
        await expect(page.getByRole('heading', { name: v })).toBeAttached();
      }
    });

    test('makes no unverified claims', async ({ page }) => {
      await expect(page.getByText(/world-class/i)).toHaveCount(0);
      // The CaterFlow order figures were dropped until they can be verified.
      await expect(page.getByText(/12K\+|Orders Processed/i)).toHaveCount(0);
    });

    test('shows the founders section', async ({ page }) => {
      await expect(page.getByRole('heading', { name: /The people you will talk to/i })).toBeVisible();
      await expect(page.getByTestId('team-member-card').first()).toBeAttached();
    });
  });

  test.describe('Founders', () => {
    const teamMembers = [
      { name: 'Lijo Varghese', role: 'Founder & Mentor' },
      { name: 'Alex Sebastian', role: 'Founder & Marketing Lead' },
      { name: 'Vishnu Manoj', role: 'Founder & Senior Developer' },
      { name: 'Jeffrey Jaison', role: 'Founder & Operational Manager' },
    ];

    test('shows exactly 4 founders', async ({ page }) => {
      await expect(page.getByTestId('team-member-card')).toHaveCount(4);
    });

    for (const member of teamMembers) {
      test(`${member.name}: name, role, photo and LinkedIn`, async ({ page }) => {
        const card = page.getByTestId('team-grid').getByTestId('team-member-card').filter({ hasText: member.name });
        await card.scrollIntoViewIfNeeded();
        await expect(card.getByText(member.role, { exact: true })).toBeVisible();

        const img = card.locator('img');
        await expect(img).toHaveAttribute('alt', `${member.name}, ${member.role} at Invenex Solutions`);
        await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0)).toBe(true);

        const li = card.locator('a[href*="linkedin.com"]');
        await expect(li).toHaveAttribute('aria-label', `${member.name} on LinkedIn`);
        await expect(li).toHaveAttribute('target', '_blank');
        await expect(li).toHaveAttribute('rel', /noopener/);
      });
    }
  });

  test('has an About page title', async ({ page }) => {
    await expect(page).toHaveTitle(/about/i);
  });

  test('is reachable from the site footer', async ({ page }) => {
    await page.goto('/');
    const link = page.locator('footer.v2-foot').getByRole('link', { name: 'About', exact: true });
    await expect(link).toHaveAttribute('href', '/about');
  });
});
