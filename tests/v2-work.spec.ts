import { test, expect, type Page } from '@playwright/test'

// Redesign project 2: the Work pages.
async function open(page: Page, path: string) {
  await page.addInitScript(() => sessionStorage.setItem('inx-pre', '1'))
  await page.goto(path)
  await expect(page.locator('#pre')).toBeHidden({ timeout: 8000 })
}

test.describe('v2 /portfolio', () => {
  test('shows the head, the four featured projects and the other twelve', async ({ page }) => {
    await open(page, '/portfolio')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Work')
    await expect(page.locator('.wk-n')).toContainText('16')
    const slides = page.locator('.wreel .sl')
    await expect(slides).toHaveCount(4)
    await expect(slides.locator('h2')).toHaveText(['Belljem Homes', 'La Mirage', 'Auto Assist', 'Q by Rayeesa'])
    await expect(slides.first().locator('.sl-link')).toHaveAttribute('href', '/portfolio/belljem-homes')
    await expect(slides.nth(3).locator('.sl-n')).toHaveText('04 / 04')
    for (let i = 0; i < 4; i++) expect(await slides.nth(i).getAttribute('style')).toContain('--pb')
    const items = page.locator('.wgrid > *')
    await expect(items).toHaveCount(12)
    await expect(items.first().locator('a')).toHaveAttribute('href', '/portfolio/rootmade')
  })

  test('"All projects" on a slide jumps to the cards', async ({ page }) => {
    await open(page, '/portfolio')
    await expect(page.locator('.sl-all').first()).toHaveAttribute('href', '#all')
    await expect(page.locator('#all')).toHaveCount(1)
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
    await expect(items).toHaveCount(3)
    await expect(live).toHaveText('3 projects')
    await press('Apps')
    await expect(items).toHaveCount(2)
    await press('Websites')
    await expect(items).toHaveCount(7)
    await press('All')
    await expect(items).toHaveCount(12)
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

test.describe('v2 /portfolio scroll motion', () => {
  const slide = (page: Page, i: number) => page.locator('.wreel .sl').nth(i)

  test('each featured slide holds the screen and the next one covers it', async ({ page }) => {
    await open(page, '/portfolio')
    // scroll so the second slide has fully arrived: the first sits under it, sunk back and dimmed
    await slide(page, 1).evaluate((el) => window.scrollTo(0, (el.parentElement as HTMLElement).offsetTop + window.innerHeight))
    await expect.poll(() => slide(page, 1).evaluate((el) => Math.round(el.getBoundingClientRect().top)), { timeout: 6000 }).toBe(0)
    await expect.poll(() => slide(page, 0).evaluate((el) => Math.round(el.getBoundingClientRect().top)), { timeout: 6000 }).toBe(0)
    await expect
      .poll(() => slide(page, 0).locator('.sl-dim').evaluate((el) => Number(getComputedStyle(el).opacity)), { timeout: 6000 })
      .toBeGreaterThan(0.3)
  })

  test('the right column trails while scrolling and lines up at rest', async ({ page, isMobile }) => {
    test.skip(isMobile, 'one column on phones')
    await page.setViewportSize({ width: 1440, height: 900 })
    await open(page, '/portfolio')
    const gap = () =>
      page.evaluate(() => {
        const r = document.querySelector('.wgrid .wc.r')!
        return Math.abs(r.getBoundingClientRect().top - r.previousElementSibling!.getBoundingClientRect().top)
      })
    // the grid sits below the featured slides: start with it on screen
    await page.locator('.wgrid').evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY))
    await page.waitForTimeout(800)
    await page.mouse.move(700, 450)
    let most = 0
    for (let i = 0; i < 8; i++) {
      await page.mouse.wheel(0, 240)
      most = Math.max(most, await gap())
    }
    expect(most).toBeGreaterThan(2)
    await expect.poll(gap, { timeout: 4000 }).toBeLessThan(0.5)
  })

  test('reduced motion: nothing dims or moves', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await open(page, '/portfolio')
    await slide(page, 1).evaluate((el) => window.scrollTo(0, (el.parentElement as HTMLElement).offsetTop + window.innerHeight))
    await page.waitForTimeout(600)
    expect(await slide(page, 0).locator('.sl-dim').evaluate((el) => getComputedStyle(el).opacity)).toBe('0')
    expect(await slide(page, 0).locator('.sl-in').evaluate((el) => getComputedStyle(el).transform)).toBe('none')
  })
})

test.describe('v2 case study', () => {
  test('full page: grabtogo', async ({ page }) => {
    await open(page, '/portfolio/grabtogo')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('GrabToGo')
    const h2s = await page.getByRole('heading', { level: 2 }).allTextContents()
    expect(h2s.slice(0, 4)).toEqual(['The brief', 'What we built', 'What changed for GrabToGo.', 'The live site, page by page.'])
    await expect(page.locator('.cres .facts > *')).toHaveCount(3)
    await expect(page.locator('blockquote')).toContainText('go-to app for deals')
    const visit = page.getByRole('link', { name: 'Visit the live site' })
    await expect(visit).toHaveAttribute('target', '_blank')
    expect(await visit.getAttribute('href')).toMatch(/^https?:\/\//)
    await expect(page.getByRole('link', { name: 'Start a project like this' })).toHaveAttribute('href', '#contact')
  })

  test('short page: onmyway', async ({ page }) => {
    await open(page, '/portfolio/onmyway-ai')
    await expect(page.getByRole('heading', { name: 'The brief' })).toHaveCount(0)
    await expect(page.locator('.cres')).toHaveCount(0)
    await expect(page.locator('blockquote')).toHaveCount(0)
    await expect(page.getByText("We designed and built OnMyWay's app.")).toBeVisible()
    expect(await page.locator('main, .v2-work').first().innerText()).not.toMatch(/logistics/i)
  })

  test('short page with approved quote: la-mirage', async ({ page }) => {
    await open(page, '/portfolio/la-mirage')
    await expect(page.locator('blockquote')).toHaveText(
      '“Our online bookings have skyrocketed since launching the new website. Invenex delivered exactly what we needed.”',
    )
  })

  test('next project wraps and re-runs the hero', async ({ page }) => {
    await open(page, '/portfolio/q-by-rayeesa')
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Q by Rayeesa')
    await page.locator('.next .pan > a').click()
    await expect(page).toHaveURL(/\/portfolio\/belljem-homes$/)
    const h1 = page.getByRole('heading', { level: 1 })
    await expect(h1).not.toContainText('Q by Rayeesa')
    await expect(h1).toHaveText('Belljem Homes')
    // every SplitText line must settle at its natural position (the lines animate by yPercent behind a mask)
    await expect
      .poll(
        () =>
          page.locator('.chero h1').evaluate((el) => {
            const lines = Array.from(el.querySelectorAll('div, span')).filter((n) => n.children.length === 0 || getComputedStyle(n).overflow === 'hidden' || n.hasAttribute('style'))
            const leaves = lines.length ? lines : [el]
            return leaves.every((n) => {
              const t = getComputedStyle(n).transform
              return t === 'none' || t === 'matrix(1, 0, 0, 1, 0, 0)'
            })
          }),
        { timeout: 8000 },
      )
      .toBe(true)
  })

  for (const width of [1440, 1024]) {
    test(`no dark band above the hero at ${width}px`, async ({ page, isMobile }) => {
      test.skip(isMobile, 'desktop and tablet widths only')
      await page.setViewportSize({ width, height: 900 })
      await open(page, '/portfolio/grabtogo')
      await page.evaluate(() => window.scrollTo(0, 0))
      const r = await page.evaluate(() => {
        const top = document.querySelector('.v2-work')!.getBoundingClientRect().top
        let el: Element | null = document.elementFromPoint(20, 40)
        let bg = 'rgba(0, 0, 0, 0)'
        while (el) {
          const c = getComputedStyle(el).backgroundColor
          if (c !== 'rgba(0, 0, 0, 0)' && c !== 'transparent') { bg = c; break }
          el = el.parentElement
        }
        return { top, bg }
      })
      expect(r.top).toBe(0)
      expect(r.bg).not.toBe('rgb(10, 10, 10)')
    })
  }

  test('unknown slug 404s', async ({ page }) => {
    const res = await page.goto('/portfolio/nope')
    expect(res?.status()).toBe(404)
  })

  test('reduced motion shows everything', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await open(page, '/portfolio/grabtogo')
    const n = await page.locator('.rv').count()
    expect(n).toBeGreaterThan(0)
    for (let i = 0; i < n; i++) {
      await expect.poll(() => page.locator('.rv').nth(i).evaluate((el) => getComputedStyle(el).opacity)).toBe('1')
    }
  })

  test('no sideways scroll at 390px', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await open(page, '/portfolio/grabtogo')
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
  })
})

test.describe('v2 /portfolio redirects', () => {
  test('easemyfly redirects to the Work page', async ({ request }) => {
    const res = await request.get('/portfolio/easemyfly', { maxRedirects: 0 })
    expect(res.status()).toBe(308)
    expect(res.headers()['location']).toBe('/portfolio')
  })
})
