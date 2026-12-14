import { test, expect, type Page } from '@playwright/test'

// the loader must exist in the page and then be gone
async function cleared(page: Page, timeout: number) {
  await expect(page.locator('#pre')).toHaveCount(1)
  await expect(page.locator('#pre')).toBeHidden({ timeout })
}

// Redesign project 1: the loader that grows into the hero.
test.describe('v2 loader', () => {
  test('clears on the first visit and shows the page', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.goto('/')
    await expect(page.locator('#pre')).toBeVisible()
    await cleared(page, 8000)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    expect(errors).toEqual([])
  })

  test('plays the quick version on the next load in the same tab', async ({ page }) => {
    await page.goto('/')
    await cleared(page, 8000)
    await page.goto('/')
    const t0 = Date.now() // from the page's arrival, not the server's response time
    await cleared(page, 3000)
    expect(Date.now() - t0).toBeLessThan(3000)
  })

  test('fades straight out under reduced motion', async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: 'reduce' })
    const page = await ctx.newPage()
    await page.goto('/')
    await cleared(page, 8000)
    await ctx.close()
  })

  test('does not jump back to the top when reloaded mid-page', async ({ page }) => {
    await page.goto('/')
    await cleared(page, 8000)
    await page.evaluate(() => window.scrollTo(0, 2000))
    await page.waitForTimeout(500)
    await page.reload()
    await cleared(page, 8000)
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(1000)
  })

  test('works with session storage blocked', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.addInitScript(() => {
      Storage.prototype.getItem = () => {
        throw new Error('blocked')
      }
    })
    await page.goto('/')
    await cleared(page, 8000)
    expect(errors).toEqual([])
  })

  test('clears on an inner page too', async ({ page }) => {
    await page.goto('/about')
    await cleared(page, 8000)
    await expect(page.locator('#fx')).toBeVisible()
  })
})

test.describe('v2 loader, layout stability', () => {
  for (const path of ['/', '/about']) {
    test(`first visit to ${path} stays under 0.1 layout shift`, async ({ page }) => {
      await page.addInitScript(() => {
        const w = window as unknown as { __cls: number }
        w.__cls = 0
        new PerformanceObserver((l) => {
          for (const e of l.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[])
            if (!e.hadRecentInput) w.__cls += e.value
        }).observe({ type: 'layout-shift', buffered: true })
      })
      await page.goto(path)
      await cleared(page, 9000)
      await page.waitForTimeout(500)
      expect(await page.evaluate(() => (window as unknown as { __cls: number }).__cls)).toBeLessThan(0.1)
    })
  }
})

test.describe('v2 loader, scroll lock', () => {
  test('the wheel does not scroll the page while the loader is up', async ({ page, isMobile }) => {
    test.skip(isMobile, 'wheel scrolling is a desktop interaction')
    await page.goto('/')
    await expect(page.locator('#pre')).toBeVisible()
    // let hydration (and Lenis) start before wheeling, as a real visitor would
    await page.waitForFunction(() => document.documentElement.classList.contains('gs') || !!document.querySelector('#pre .tile[style]'))
    await page.mouse.move(600, 400)
    for (let i = 0; i < 6; i++) {
      await page.mouse.wheel(0, 300)
      await page.waitForTimeout(60)
    }
    // the check only means something while the loader is still covering the page
    expect(await page.locator('#pre').isVisible()).toBe(true)
    await page.waitForTimeout(300)
    expect(await page.evaluate(() => window.scrollY)).toBeLessThan(5)
  })
})
