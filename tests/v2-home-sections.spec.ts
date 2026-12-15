import { test, expect, type Page } from '@playwright/test'

// Redesign project 1: the homepage sections below the hero.
async function open(page: Page) {
  await page.addInitScript(() => sessionStorage.setItem('inx-pre', '1'))
  await page.goto('/')
  await expect(page.locator('#pre')).toBeHidden({ timeout: 8000 })
}

test.describe('v2 homepage, first half', () => {
  test('has the section headings from the approved design', async ({ page }) => {
    await open(page)
    for (const h of ['Featured projects', 'More work for teams in India and the UAE.', 'Four things, done properly.']) {
      await expect(page.getByRole('heading', { level: 2, name: h })).toHaveCount(1)
    }
    await expect(page.locator('#names a')).toHaveCount(12)
  })

  test('shows four featured projects, each linking to its project page', async ({ page }) => {
    await open(page)
    const pans = page.locator('.pan')
    await expect(pans).toHaveCount(4)
    const urls = ['/portfolio/belljem-homes', '/portfolio/rootmade', '/portfolio/ahazz-designs', '/portfolio/aa-rentacar']
    for (let i = 0; i < 4; i++) {
      // the link stays hidden until its panel travels in, so find it by place, not by role
      await expect(pans.nth(i).locator('.tx a')).toHaveAttribute('href', urls[i])
      await expect(pans.nth(i).locator('.tx a')).toContainText('See the project')
      await expect(pans.nth(i).locator('.tx a')).not.toHaveAttribute('target', /.*/)
    }
  })

  test('work cards open the project pages while the client wall stays on live sites', async ({ page }) => {
    await open(page)
    expect(await page.locator('.rows .c').first().getAttribute('href')).toMatch(/^\/portfolio\//)
    const hrefs = await page.locator('#names a').evaluateAll((els) => els.map((e) => e.getAttribute('href')))
    expect(hrefs.length).toBeGreaterThan(0)
    for (const h of hrefs) expect(h).toMatch(/^https:\/\//)
  })

  test('gives service pictures evenly rounded corners and real service links', async ({ page }) => {
    await open(page)
    const pic = page.locator('.sc .pic').first()
    for (const c of ['border-top-left-radius', 'border-top-right-radius', 'border-bottom-left-radius', 'border-bottom-right-radius']) {
      await expect(pic).toHaveCSS(c, '26px')
    }
    await expect(page.locator('.sc').first()).toHaveAttribute('href', '/services/platform-development')
    await expect(page.locator('.ongoing a', { hasText: 'See pricing' })).toHaveAttribute('href', '/pricing')
  })

  test('does not scroll sideways on a phone', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await open(page)
    for (const y of [0.25, 0.5, 0.75, 1]) {
      await page.evaluate((f) => window.scrollTo(0, document.documentElement.scrollHeight * f), y)
      await page.waitForTimeout(200)
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
    }
  })
})

test.describe('v2 homepage, second half', () => {
  test('shows CaterFlow and NeemChat, and no ERP', async ({ page }) => {
    await open(page)
    await expect(page.locator('.nc a.btn')).toHaveAttribute('href', 'https://neemchat.com')
    await expect(page.locator('.cf a.btn')).toHaveAttribute('href', 'https://caterflow.in')
    await expect(page.getByText('Invenex ERP')).toHaveCount(0)
  })

  test('lets the keyboard reach links before their reveal has played', async ({ page, isMobile }) => {
    await open(page)
    // the contact block's chat bubbles are hidden on phones to keep the page short
    for (const sel of ['#names a', '.sc', '#vt0', ...(isMobile ? [] : ['.msg']), '.skt .btn', '#work .ph .btn']) {
      const el = page.locator(sel).first()
      await el.focus()
      await expect(el).toBeFocused()
    }
  })

  test('switches testimonials by tab and arrow key', async ({ page }) => {
    await open(page)
    await page.locator('#voices').scrollIntoViewIfNeeded()
    await page.locator('#vt3').click()
    await expect(page.locator('#vqc')).toContainText('Gayannas Merlaz')
    await page.keyboard.press('ArrowRight')
    await expect(page.locator('#vqc')).toContainText('Rayeesa Absal')
    await expect(page.locator('#vt4')).toHaveAttribute('aria-selected', 'true')
    await expect(page.locator('#vt4')).toBeFocused()
  })

  test('shows the real Google rating and five reviews', async ({ page }) => {
    await open(page)
    await page.locator('#reviews').scrollIntoViewIfNeeded()
    await expect(page.locator('#gnum')).toHaveText('5.0', { timeout: 5000 })
    await expect(page.locator('.rv1')).toHaveCount(5)
    await expect(page.locator('.rv1').first()).toContainText('Benny John')
    await expect(page.locator('.score a.btn')).toHaveAttribute('href', 'https://maps.google.com/?cid=18255033184029148284')
  })

  test('links every reel to Instagram', async ({ page }) => {
    await open(page)
    const reels = page.locator('.reel')
    await expect(reels).toHaveCount(5)
    for (const href of await reels.evaluateAll((els) => els.map((e) => e.getAttribute('href')))) {
      expect(href).toMatch(/^https:\/\/www\.instagram\.com\/reel\//)
    }
  })

  test('has the contact band with real ways to reach us', async ({ page }) => {
    await open(page)
    const sky = page.locator('#contact')
    await expect(sky.getByRole('heading', { level: 2 })).toHaveText('Have a project in mind? Tell us about it.')
    await expect(sky.locator('.msg').nth(1)).toHaveAttribute('href', 'mailto:info@invenex.in')
    await expect(sky.locator('.msg').first()).toHaveAttribute('href', /^https:\/\/wa\.me\//)
  })

  test('keeps testimonials still under reduced motion', async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: 'reduce' })
    const page = await ctx.newPage()
    await open(page)
    await page.locator('#voices').scrollIntoViewIfNeeded()
    await expect(page.locator('#vt0')).toHaveAttribute('aria-selected', 'true')
    await page.waitForTimeout(8000)
    await expect(page.locator('#vt0')).toHaveAttribute('aria-selected', 'true')
    await ctx.close()
  })
})

test.describe('v2 homepage, navigation', () => {
  test('navigation away and back leaves no leaked animations', async ({ page, isMobile }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await open(page)
    await page.waitForTimeout(1000)
    const first = await page.evaluate(() => (window as unknown as { __stKept: () => number }).__stKept())
    // lasting triggers only: play-once ones remove themselves whenever they happen to fire
    expect(first).toBeGreaterThan(5)
    // a client-side visit from the top of the page, so the way back lands at the top too
    // (play-once triggers lower down remove themselves once they have fired)
    if (isMobile) {
      await page.locator('#pin .menu').click()
      await page.locator('#mm a[href="/careers"]').click()
    } else {
      await page.locator('#pin .pill a[href="/careers"]').click()
    }
    await expect(page).toHaveURL(/\/careers$/)
    await page.goBack()
    await expect(page).toHaveURL(/\/$/)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    const box = await page.locator('#gl').boundingBox()
    expect(box?.width ?? 0).toBeGreaterThan(0)
    await page.waitForTimeout(1000)
    expect(await page.evaluate(() => (window as unknown as { __stKept: () => number }).__stKept())).toBe(first)
    expect(errors).toEqual([])
  })
})

test.describe('v2 homepage, layout stability', () => {
  test('pinned sections do not count as layout shift while scrolling', async ({ page, isMobile }) => {
    test.skip(isMobile, 'the pins run on wide screens with a mouse wheel')
    await page.addInitScript(() => {
      const w = window as unknown as { __cls: number }
      w.__cls = 0
      new PerformanceObserver((l) => {
        for (const e of l.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[])
          if (!e.hadRecentInput) w.__cls += e.value
      }).observe({ type: 'layout-shift', buffered: true })
    })
    await open(page)
    await page.waitForTimeout(1000)
    const atLoad = await page.evaluate(() => (window as unknown as { __cls: number }).__cls)
    await page.mouse.move(640, 360)
    // wheel through the featured pin and the process pin
    for (let i = 0; i < 140; i++) {
      await page.mouse.wheel(0, 100)
      await page.waitForTimeout(30)
    }
    await page.waitForTimeout(800)
    const scrolled = (await page.evaluate(() => (window as unknown as { __cls: number }).__cls)) - atLoad
    expect(scrolled).toBeLessThan(0.05)
  })
})

test.describe('v2 homepage, moving content', () => {
  test('a work card holds still while it has keyboard focus', async ({ page }) => {
    await open(page)
    const card = page.locator('#work .row .c:not([aria-hidden])').first()
    await card.focus()
    await page.waitForTimeout(300)
    // the track's travel (translate x), not its outline: the rows also lean with scroll speed
    const track = page.locator('#work .row').first().locator('> *').first()
    const x = () => track.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m41)
    const a = await x()
    await page.waitForTimeout(1500)
    expect(Math.abs((await x()) - a)).toBeLessThan(1)
  })

  test('testimonial autoplay is not announced; a chosen tab is', async ({ page }) => {
    await open(page)
    await expect(page.locator('#vq')).toHaveAttribute('aria-live', 'off')
    await page.locator('#vt2').click()
    await expect(page.locator('#vq')).toHaveAttribute('aria-live', 'polite')
  })
})

test.describe('v2 homepage without its scripts', () => {
  test('reveal blocks still become visible if the app script never runs', async ({ page }) => {
    // the inline html.js script runs, but block every Next.js chunk
    await page.route(/\/_next\/static\/chunks\/.*\.js(\?|$)/, (r) => r.abort())
    await page.goto('/')
    await page.waitForTimeout(6500)
    const rv = page.locator('.v2-page .rv').first()
    await expect(rv).toHaveCSS('opacity', '1')
  })
})
