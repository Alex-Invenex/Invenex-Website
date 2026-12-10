import { test, expect, type Page } from '@playwright/test'

// Redesign project 2: the Work pages.
async function open(page: Page, path: string) {
  await page.addInitScript(() => sessionStorage.setItem('inx-pre', '1'))
  await page.goto(path)
  await expect(page.locator('#pre')).toBeHidden({ timeout: 8000 })
}

test.describe('v2 /portfolio', () => {
  test('shows the head and all 16 projects in homepage order', async ({ page }) => {
    await open(page, '/portfolio')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Work we designed and built.')
    const items = page.locator('.wgrid > *')
    await expect(items).toHaveCount(16)
    await expect(items.first().locator('a')).toHaveAttribute('href', '/portfolio/belljem-homes')
  })

  test('colour panels fall on every fifth item', async ({ page }) => {
    await open(page, '/portfolio')
    const pans = page.locator('.wgrid > .pan')
    await expect(pans).toHaveCount(4)
    for (const i of [0, 5, 10, 15]) {
      await expect(page.locator('.wgrid > *').nth(i)).toHaveClass(/\bpan\b/)
    }
    for (let i = 0; i < 4; i++) expect(await pans.nth(i).getAttribute('style')).toContain('--pb')
  })

  test('filters by keyboard and announces the count', async ({ page }) => {
    await open(page, '/portfolio')
    const items = page.locator('.wgrid > *')
    const live = page.locator('[aria-live="polite"]')
    const press = async (name: string) => {
      const b = page.getByRole('button', { name: new RegExp('^' + name) })
      await b.focus()
      await page.keyboard.press('Enter')
      return b
    }
    const stores = await press('Online stores')
    await expect(stores).toHaveAttribute('aria-pressed', 'true')
    await expect(items).toHaveCount(4)
    await expect(live).toHaveText('4 projects')
    await expect(items.first()).toHaveClass(/\bpan\b/)
    await press('Apps')
    await expect(items).toHaveCount(2)
    await press('All')
    await expect(items).toHaveCount(16)
  })

  test('cards are visible without scripts', async ({ browser }, testInfo) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false, baseURL: testInfo.project.use.baseURL })
    const page = await ctx.newPage()
    await page.goto('/portfolio')
    // smoke check: without scripts nothing hides the cards (the .js hide rule never applies)
    const last = page.locator('.wgrid > *').last()
    expect(Number(await last.evaluate((el) => getComputedStyle(el).opacity))).toBeGreaterThan(0.9)
    await ctx.close()
  })

  test('reduced motion shows every card', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await open(page, '/portfolio')
    const last = page.locator('.wgrid > *').last()
    await last.scrollIntoViewIfNeeded()
    await expect.poll(() => last.evaluate((el) => getComputedStyle(el).opacity)).toBe('1')
  })

  test('no sideways scroll at 390px', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await open(page, '/portfolio')
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
  })
})
