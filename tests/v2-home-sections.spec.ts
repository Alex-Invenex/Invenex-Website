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
    for (const h of ['Selected work', 'What we do']) {
      await expect(page.getByRole('heading', { level: 2, name: h, exact: true })).toHaveCount(1)
    }
    await expect(page.locator('#names a:not([aria-hidden])')).toHaveCount(12)
  })

  test('shows five projects, each linking to its project page', async ({ page }) => {
    await open(page)
    const slides = page.locator('#work .wsl')
    const urls = ['rootmade', 'alshahama-marine', 'belljem-homes', 'la-mirage', 'ahazz-designs']
    await expect(slides).toHaveCount(urls.length)
    for (let i = 0; i < urls.length; i++) {
      // a slide stays hidden until it travels in, so find its link by place, not by role
      await expect(slides.nth(i).locator('.txt a')).toHaveAttribute('href', `/portfolio/${urls[i]}`)
    }
    await expect(page.locator('#work .wtop a')).toHaveAttribute('href', '/portfolio')
  })

  test('scrolling brings each project over the last', async ({ page, isMobile }) => {
    test.skip(isMobile, 'phones get a swipe row')
    await open(page)
    const slides = page.locator('#work .wsl')
    for (const i of [2, 4, 0]) {
      await page.evaluate((i) => {
        const r = document.querySelector<HTMLElement>('#work')!
        window.scrollTo(0, r.getBoundingClientRect().top + scrollY + ((r.offsetHeight - innerHeight) * i) / 4)
      }, i)
      await expect(slides.nth(i)).toBeInViewport({ ratio: 0.98 })
      for (let j = 0; j < 5; j++) if (j !== i) await expect(slides.nth(j)).toBeHidden()
    }
  })

  test('the hero button lands with the first project filling the screen', async ({ page, isMobile }) => {
    test.skip(isMobile, 'phones use the native jump')
    await open(page)
    await page.locator('#pin .copy').getByRole('link', { name: 'See our work' }).click()
    await expect.poll(() => page.locator('#work').evaluate((e) => Math.round(Math.abs(e.getBoundingClientRect().top))), { timeout: 8000 }).toBeLessThan(3)
  })

  test('the Ziera house lights up room by room', async ({ page }) => {
    await open(page)
    const sec = page.locator('.zlights')
    await expect(sec.getByRole('link', { name: 'See the project: Ziera Inc' })).toHaveAttribute('href', '/portfolio/ziera-inc')
    await page.waitForFunction(() => document.documentElement.classList.contains('gs'))
    const at = (f: number) =>
      page.evaluate((f) => {
        const el = document.querySelector<HTMLElement>('.zlights')!
        window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + (el.offsetHeight - innerHeight) * f, behavior: 'instant' })
      }, f)
    const lit = () => page.evaluate(() => [...document.querySelectorAll('.zl')].filter((e) => Number(getComputedStyle(e).opacity) > 0.9).length)
    await at(0.02)
    await expect.poll(lit).toBe(0)
    await at(0.58)
    await expect.poll(lit).toBe(4)
    await at(1)
    await expect.poll(lit).toBe(8)
  })

  test('the client wall links to live sites', async ({ page }) => {
    await open(page)
    const hrefs = await page.locator('#names a:not([aria-hidden])').evaluateAll((els) => els.map((e) => e.getAttribute('href')))
    expect(hrefs.length).toBeGreaterThan(0)
    for (const h of hrefs) expect(h).toMatch(/^https:\/\//)
  })

  test('service names follow the scroll and link to their pages', async ({ page, isMobile }) => {
    await open(page)
    const names = page.locator('#services .svnames a')
    await expect(names).toHaveText(['Platforms', 'Websites', 'Mobile apps', 'Online stores'])
    await expect(names.first()).toHaveAttribute('href', '/services/platform-development')
    await expect(page.locator('.ongoing a', { hasText: 'See pricing' })).toHaveAttribute('href', '/pricing')
    if (isMobile) {
      // the first tap picks a name, the second opens it
      await names.nth(3).tap()
      await expect(names.nth(3)).toHaveClass(/on/)
      await expect(page).toHaveURL(/\/$/)
      await names.nth(3).tap()
      await expect(page).toHaveURL(/\/services\/ecommerce$/)
      return
    }
    await page.evaluate(() => {
      const r = document.querySelector<HTMLElement>('.svhold')!
      window.scrollTo(0, r.getBoundingClientRect().top + scrollY + (r.offsetHeight - innerHeight) * 0.6)
    })
    await expect(names.nth(2)).toHaveClass(/on/)
    await expect(page.locator('#services figure.on figcaption')).toHaveText('GrabToGo, deals app')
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
    for (const sel of ['#names a:not([aria-hidden])', '.svnames a', '#vt0', ...(isMobile ? [] : ['.msg']), '.skt .btn', '#work .wtop a']) {
      const el = page.locator(sel).first()
      await el.focus()
      await expect(el).toBeFocused()
    }
  })

  test('switches testimonials by tab and arrow key', async ({ page }) => {
    await open(page)
    await page.locator('#voices').scrollIntoViewIfNeeded()
    await page.locator('#vt1').click()
    await expect(page.locator('#vqc')).toContainText('Lijo Varghese')
    await page.keyboard.press('ArrowRight')
    await expect(page.locator('#vqc')).toContainText('Mathews Jacob')
    await expect(page.locator('#vt2')).toHaveAttribute('aria-selected', 'true')
    await expect(page.locator('#vt2')).toBeFocused()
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
    // wheel through the project slides, the service names and the process pin
    for (let i = 0; i < 170; i++) {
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
    // the moving rows now live on the About page
    await page.addInitScript(() => sessionStorage.setItem('inx-pre', '1'))
    await page.goto('/about')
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
