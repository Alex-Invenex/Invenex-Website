import { test, expect } from '@playwright/test'

// Redesign project 1: the new navbar and footer on every page.
test.describe('v2 site frame', () => {
  test.beforeEach(async ({ page }) => {
    // skip the first-visit loader so the frame is testable straight away
    await page.addInitScript(() => sessionStorage.setItem('inx-pre', '1'))
    await page.goto('/about')
  })

  test('shows the compact nav with the main links', async ({ page, isMobile }) => {
    const nav = page.locator('#fx')
    await expect(nav).toBeVisible()
    if (!isMobile) {
      for (const [name, href] of [['Work', '/portfolio'], ['Services', '/services'], ['Products', '/products'], ['About', '/about'], ['Careers', '/careers']]) {
        await expect(nav.getByRole('link', { name, exact: true })).toHaveAttribute('href', href)
      }
    }
    await expect(nav.getByRole('link', { name: 'Start a project' })).toHaveAttribute('href', '/contact')
  })

  test('opens and closes the phone menu from the keyboard', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    const btn = page.locator('#fx .menu')
    await btn.click()
    await expect(btn).toHaveAttribute('aria-expanded', 'true')
    const sheet = page.locator('#mm')
    await expect(sheet).toHaveAttribute('aria-hidden', 'false')
    await expect(sheet.getByRole('link', { name: 'Work' })).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(sheet).toHaveAttribute('aria-hidden', 'true')
    await expect(btn).toBeFocused()
  })

  test('has the black footer with contact details and two clocks', async ({ page }) => {
    const footer = page.locator('footer.v2-foot')
    await expect(footer).toHaveCSS('background-color', 'rgb(14, 14, 14)')
    await expect(footer.getByRole('link', { name: 'info@invenex.in' })).toHaveAttribute('href', 'mailto:info@invenex.in')
    await expect(footer.locator('.clk')).toHaveCount(2)
    await expect(footer.locator('.clk').first()).toContainText('Kochi')
    await expect(footer.locator('.clk').nth(1)).toContainText('Dubai')
  })
})

test.describe('v2 transitions and floating button', () => {
  test('wipes the page with white between routes', async ({ page, isMobile }) => {
    test.skip(isMobile, 'same overlay on every width')
    await page.addInitScript(() => sessionStorage.setItem('inx-pre', '1'))
    await page.goto('/about')
    // the loader clears only after hydration; before that a click is a plain page load
    await expect(page.locator('#pre')).toBeHidden()
    // record the overlay's look the moment it appears
    await page.evaluate(() => {
      const w = window as unknown as { __ov: string[] }
      w.__ov = []
      new MutationObserver(() => {
        const o = document.querySelector('[data-transition-overlay]')
        if (o) {
          const cs = getComputedStyle(o)
          w.__ov.push(cs.backgroundColor + '|' + cs.backdropFilter)
        }
      }).observe(document.body, { childList: true, subtree: true })
    })
    await page.locator('#fx a[href="/careers"]').click()
    await expect(page).toHaveURL(/\/careers$/)
    const seen = await page.evaluate(() => (window as unknown as { __ov: string[] }).__ov)
    expect(seen.length).toBeGreaterThan(0)
    expect(seen[0]).toBe('rgb(255, 255, 255)|none')
  })

  test('shows the WhatsApp button in black with a white icon', async ({ page }) => {
    await page.addInitScript(() => sessionStorage.setItem('inx-pre', '1'))
    await page.goto('/about')
    const b = page.getByTestId('whatsapp-button')
    await expect(b).toHaveCSS('background-color', 'rgb(14, 14, 14)')
    await expect(b.locator('svg')).toHaveCSS('color', 'rgb(255, 255, 255)')
  })
})

test.describe('v2 services menu', () => {
  test('opens from the keyboard and closes with Escape', async ({ page, isMobile }) => {
    test.skip(isMobile, 'the services menu is a wide-screen control')
    await page.addInitScript(() => sessionStorage.setItem('inx-pre', '1'))
    await page.goto('/')
    const trigger = page.locator('#pin .has-mega > a')
    await trigger.focus()
    const first = page.locator('#pin .mega a').first()
    await expect(first).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(first).toBeHidden()
    await expect(trigger).toBeFocused()
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
  })
})

test.describe('v2 frame across client-side navigation', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => sessionStorage.setItem('inx-pre', '1'))
  })

  test('the compact nav shows on an inner page reached from a scrolled homepage', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('#pre')).toBeHidden({ timeout: 15000 })
    await page.locator('#services').scrollIntoViewIfNeeded()
    await page.waitForTimeout(400)
    await page.locator('#services .svnames a').first().click()
    await expect(page).toHaveURL(/\/services\/platform-development$/)
    await page.waitForTimeout(800)
    await expect(page.locator('#fx')).toHaveClass(/\bshow\b/)
    const box = await page.locator('#fx').boundingBox()
    expect(box!.y).toBeGreaterThanOrEqual(-1)
  })

  // the clicked logo keeps focus across the page change; that focus used to
  // hold the compact bar open on top of the homepage hero's own header
  for (const from of ['/services', '/services/web-development']) {
    test(`back to the homepage from ${from} by the logo shows one header`, async ({ page }) => {
      await page.goto(from)
      await expect(page.locator('#pre')).toBeHidden({ timeout: 15000 })
      await page.locator('#fx a.logo').click()
      await expect(page).toHaveURL(/\/$/)
      await page.waitForTimeout(1200)
      const box = await page.locator('#fx').boundingBox()
      expect(box!.y + box!.height).toBeLessThanOrEqual(0)
      await expect(page.locator('#pin header.nav')).toBeInViewport()
    })
  }

  test('ctrl-click on a site link opens a new tab and leaves this page alone', async ({ page, context, isMobile }) => {
    test.skip(isMobile, 'modifier clicks are a desktop interaction')
    await page.goto('/about')
    await expect(page.locator('#pre')).toBeHidden()
    const link = page.locator('footer.v2-foot a[href="/careers"]')
    const [popup] = await Promise.all([context.waitForEvent('page'), link.click({ modifiers: ['Control'] })])
    await popup.waitForURL(/\/careers$/)
    await page.waitForTimeout(600)
    expect(page.url()).toMatch(/\/about$/)
  })

  test('the footer has no giant wordmark', async ({ page }) => {
    await page.goto('/about')
    await expect(page.locator('footer.v2-foot .giant')).toHaveCount(0)
  })

  test('a link to a homepage section lands at that section', async ({ page }) => {
    await page.addInitScript(() => sessionStorage.setItem('inx-pre', '1'))
    await page.goto('/#process')
    await expect(page).toHaveURL(/\/#process$/)
    await page.waitForTimeout(3500)
    // Process pins centred on screen, so its top sits in the upper part of the view, not at the very top
    const [top, vh] = await page.locator('#process').evaluate((el) => [el.getBoundingClientRect().top, window.innerHeight])
    expect(top).toBeGreaterThan(-10)
    expect(top).toBeLessThan(vh * 0.4)
  })

  for (const id of ['products', 'voices', 'contact']) {
    test(`a link to #${id} lands at that section`, async ({ page }) => {
      await page.addInitScript(() => sessionStorage.setItem('inx-pre', '1'))
      await page.goto(`/#${id}`)
      const top = () => page.locator(`#${id}`).evaluate((el) => Math.abs(el.getBoundingClientRect().top - 90))
      await expect.poll(top, { timeout: 8000 }).toBeLessThan(120)
    })
  }
})

test('the hero menu button reports the menu closed again after Escape', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'the hero menu button shows on phones')
  await page.addInitScript(() => sessionStorage.setItem('inx-pre', '1'))
  await page.goto('/')
  await expect(page.locator('#pre')).toBeHidden({ timeout: 15000 })
  const btn = page.locator('#pin .menu')
  await btn.click()
  await expect(btn).toHaveAttribute('aria-expanded', 'true')
  await page.keyboard.press('Escape')
  await expect(page.locator('#mm')).toBeHidden()
  await expect(btn).toHaveAttribute('aria-expanded', 'false')
})

test.describe('v2 Work links and light nav', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => sessionStorage.setItem('inx-pre', '1'))
  })

  for (const path of ['/', '/about']) {
    test(`nav Work link goes to /portfolio on ${path}`, async ({ page, isMobile }) => {
      test.skip(isMobile, 'the desktop pill is hidden on phones')
      await page.goto(path)
      if (path === '/') await expect(page.locator('#pre')).toBeHidden({ timeout: 15000 })
      await expect(page.locator('header .pill').getByRole('link', { name: 'Work', exact: true }).first()).toHaveAttribute('href', '/portfolio')
    })
  }

  test('nav Work link is current on a case page, and the footer links to /portfolio', async ({ page, isMobile }) => {
    await page.goto('/portfolio/grabtogo')
    if (!isMobile) await expect(page.locator('#fx .pill').getByRole('link', { name: 'Work', exact: true })).toHaveAttribute('aria-current', 'page')
    await expect(page.locator('footer.v2-foot').getByRole('link', { name: 'Work', exact: true })).toHaveAttribute('href', '/portfolio')
  })

  for (const path of ['/portfolio', '/portfolio/grabtogo']) {
    test(`nav is light on ${path}`, async ({ page }) => {
      await page.goto(path)
      const nav = page.locator('#fx')
      await expect(nav).not.toHaveClass(/pg-dark/)
      const bg = await nav.getByRole('link', { name: 'Start a project' }).evaluate((e) => getComputedStyle(e).backgroundColor)
      expect(bg).not.toBe('rgb(255, 255, 255)')
      // the colour behind the nav must not be the old dark body
      const behind = await page.evaluate(() => {
        window.scrollTo(0, 0)
        let el: Element | null = document.elementFromPoint(20, 40)
        while (el) {
          const c = getComputedStyle(el).backgroundColor
          if (c !== 'rgba(0, 0, 0, 0)' && c !== 'transparent') return c
          el = el.parentElement
        }
        return 'rgba(0, 0, 0, 0)'
      })
      expect(behind).not.toBe('rgb(10, 10, 10)')
    })
  }

  test('nav is light on the redesigned inner pages', async ({ page }) => {
    for (const path of ['/about', '/services', '/pricing', '/contact', '/careers']) {
      await page.goto(path)
      await expect(page.locator('#fx')).not.toHaveClass(/pg-dark/)
    }
  })
})
