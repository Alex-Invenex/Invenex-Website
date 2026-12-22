import { test, expect } from '@playwright/test'

// Redesign project 1: the pinned 3D hero.
const H1 = 'Websites, online stores and apps, designed and built in Kochi.'

test.describe('v2 hero', () => {
  test('shows the headline and the two actions', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('#pre')).toBeHidden({ timeout: 8000 })
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(H1)
    const hero = page.locator('#pin')
    await expect(hero.locator('.copy').getByRole('link', { name: 'Start a project' })).toHaveAttribute('href', '#contact')
    await expect(hero.locator('.copy').getByRole('link', { name: 'See our work' })).toHaveAttribute('href', '#work')
  })

  test('shows the client caption and the progress bars once the intro has played', async ({ page }) => {
    await page.addInitScript(() => sessionStorage.setItem('inx-pre', '1'))
    await page.goto('/')
    await expect(page.locator('#pre')).toBeHidden()
    await expect(page.locator('#cap')).toBeVisible()
    await expect(page.locator('#cap')).toContainText('GrabToGo')
    await expect(page.locator('#seg button').first()).toBeVisible()
  })

  test('turns to the next clients as you scroll, and the site colour follows', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('#pre')).toBeHidden({ timeout: 8000 })
    await expect(page.locator('#cap')).toContainText('GrabToGo')
    // halfway through the pinned run is the third client
    await page.evaluate(() => {
      const pin = document.getElementById('pin')!
      window.scrollTo(0, pin.offsetTop + (pin.offsetHeight - window.innerHeight) * 0.5)
    })
    await expect(page.locator('#cap')).toContainText('Al Shahama Marine', { timeout: 8000 })
    const set = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--set').trim())
    expect(set).toBe('#0C3A88')
  })

  test('a tap on the phones brings the next client, a drag does not', async ({ page, isMobile }) => {
    test.skip(!!isMobile, 'mouse only')
    test.slow()
    await page.goto('/')
    await expect(page.locator('#pre')).toBeHidden({ timeout: 15000 })
    await page.waitForTimeout(500)
    test.skip((await page.locator('.nojs').count()) > 0, 'this browser has no WebGL')
    const box = (await page.locator('#gl').boundingBox())!
    const x = box.x + box.width * 0.64
    const y = box.y + box.height * 0.5
    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(x + 90, y, { steps: 6 })
    await page.mouse.up()
    await expect(page.locator('#frame')).toHaveClass(/held/)
    await page.waitForTimeout(2500)
    await expect(page.locator('#cap b')).toHaveText('GrabToGo')
    await page.mouse.click(x, y)
    await expect(page.locator('#cap b')).toHaveText('La Mirage', { timeout: 15000 })
  })

  test('still loads when WebGL is unavailable', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    // no console noise either: the hero checks for WebGL before starting three.js
    page.on('console', (m) => m.type() === 'error' && /WebGL/i.test(m.text()) && errors.push(m.text()))
    await page.addInitScript(() => {
      // test stub: no WebGL contexts, everything else as normal
      const orig = HTMLCanvasElement.prototype.getContext as (this: HTMLCanvasElement, ...a: unknown[]) => unknown
      ;(HTMLCanvasElement.prototype as unknown as { getContext: typeof orig }).getContext = function (this: HTMLCanvasElement, type: unknown, ...rest: unknown[]) {
        if (String(type).startsWith('webgl')) return null
        return orig.call(this, type, ...rest)
      }
    })
    await page.goto('/')
    await expect(page.locator('#pre')).toBeHidden({ timeout: 8000 })
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(H1)
    await expect(page.locator('#frame .nojs')).toHaveCount(1)
    expect(errors).toEqual([])
  })
})
