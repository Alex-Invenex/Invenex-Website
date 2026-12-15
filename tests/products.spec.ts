import { test, expect } from '@playwright/test'

test.describe('Story 3-5: Products Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/products')
  })

  test('has correct page title and metadata', async ({ page }) => {
    await expect(page).toHaveTitle(/Our Products.*Invenex/i)
  })

  test('displays hero section with correct messaging', async ({ page }) => {
    // Copy is "WE BUILD" / "PRODUCTS TOO." now (was "We Build Our Own Products Too").
    const heroTitle = page.locator('#products-hero-title')
    await expect(heroTitle).toBeVisible()
    await expect(heroTitle).toContainText(/we build/i)
    await expect(heroTitle).toContainText(/products too/i)
  })

  test('displays CaterFlow section with all features', async ({ page }) => {
    const caterflowSection = page.getByTestId('caterflow-section')
    await expect(caterflowSection).toBeVisible()

    // Check heading
    const caterflowTitle = page.locator('#caterflow-title')
    await expect(caterflowTitle).toHaveText('CaterFlow')

    // Check Live Product badge
    await expect(caterflowSection.getByText('Live Product', { exact: true })).toBeVisible()

    // Check features list (Dec 2026 redesign: same six features, sentence case;
    // getByText is case-insensitive)
    const features = [
      'Order management',
      'Inventory tracking',
      'Staff scheduling',
      'Financial reports',
      'Customer portal',
      'Mobile app for field staff',
    ]
    for (const feature of features) {
      await expect(caterflowSection.getByText(feature)).toBeVisible()
    }
  })

  test('CaterFlow external link has correct attributes', async ({ page }) => {
    const caterflowLink = page.getByTestId('caterflow-link')
    await expect(caterflowLink).toBeVisible()
    await expect(caterflowLink).toHaveAttribute('href', 'https://caterflow.in')
    await expect(caterflowLink).toHaveAttribute('target', '_blank')
    await expect(caterflowLink).toHaveAttribute('rel', 'noopener noreferrer')
  })

  test('displays Invenex ERP teaser section', async ({ page }) => {
    const invenexSection = page.getByTestId('invenex-erp-section')
    await expect(invenexSection).toBeVisible()

    // Check heading
    const invenexTitle = page.locator('#invenex-erp-title')
    await expect(invenexTitle).toHaveText('Invenex ERP')

    // Check Coming Soon badge
    await expect(invenexSection.getByText('Coming Soon').first()).toBeVisible()

    // Check description positions against catering/food service, not Zoho
    await expect(
      invenexSection.getByText(/ERP built for catering and food service/i)
    ).toBeVisible()
  })

  test('displays Invenex ERP planned features', async ({ page }) => {
    const invenexSection = page.getByTestId('invenex-erp-section')

    const plannedFeatures = [
      'CRM & Sales Pipeline',
      'Project Management',
      'HR & Payroll',
      'Accounting & Invoicing',
      'Inventory Management',
      'Custom Workflows',
    ]
    for (const feature of plannedFeatures) {
      await expect(invenexSection.getByText(feature)).toBeVisible()
    }
  })

  test('has enabled waitlist link for Invenex ERP', async ({ page }) => {
    const waitlistLink = page.getByRole('link', { name: /join the waitlist/i })
    await expect(waitlistLink).toBeVisible()
    await expect(waitlistLink).toHaveAttribute('href', '/contact?intent=erp-waitlist')
  })

  // The 50+ businesses / 12K+ orders figures were dropped in the Dec 2026
  // redesign because caterflow.in no longer shows them. "Verified figures
  // only" now means none of the unverifiable ones may come back.
  test('CaterFlow stats show verified figures only', async ({ page }) => {
    const caterflowSection = page.getByTestId('caterflow-section')
    await expect(caterflowSection).toBeVisible()
    await expect(page.getByText('Catering Businesses', { exact: true })).toHaveCount(0)
    await expect(page.getByText('Orders Processed')).toHaveCount(0)
    await expect(page.getByText(/private trial with 50/i)).toHaveCount(0)
    await expect(page.getByText(/\b50\+/)).toHaveCount(0)
    await expect(page.getByText(/12K\+/i)).toHaveCount(0)
    await expect(page.getByText('500+')).toHaveCount(0)
    await expect(page.getByText(/active users/i)).toHaveCount(0)
    await expect(page.getByText(/99%?\.?9?%?\s*uptime/i)).toHaveCount(0)
  })

  test('CaterFlow description matches homepage positioning', async ({ page }) => {
    const caterflowSection = page.getByTestId('caterflow-section')
    await expect(
      caterflowSection.getByText(/a complete catering management platform/i)
    ).toBeVisible()
    await expect(page.getByText(/complete ERP solution/i)).toHaveCount(0)
  })

  test('CTA section links to contact page', async ({ page }) => {
    // The "Want us to build yours?" band offers "Book a 15-min fit call"
    // (/contact) and "See pricing" (/pricing).
    const ctaLink = page.getByRole('link', { name: /book a 15-min fit call/i })
    await expect(ctaLink).toBeVisible()
    await expect(ctaLink).toHaveAttribute('href', '/contact')
  })

  test('CTA area shows platform price with a pricing link', async ({ page }) => {
    // Dec 2026 redesign: the price sits in its own block ("Platform builds
    // are" + the figure) and the inline "pricing" link in the line under it,
    // both inside the "Want us to build yours?" band.
    const band = page.locator('section[aria-labelledby="build-yours-title"]')
    await expect(band.getByText(/platform builds are/i)).toBeVisible()
    await expect(band.getByText('₹9,60,000').first()).toBeVisible()
    // Scope to the band's own "pricing" link — the footer also has one.
    const pricingLink = band.getByRole('link', { name: /^pricing$/i })
    await expect(pricingLink).toBeVisible()
    await expect(pricingLink).toHaveAttribute('href', '/pricing')
  })

  test('page is accessible with proper landmarks', async ({ page }) => {
    // Check main landmark (provided by layout)
    const main = page.locator('#main-content')
    await expect(main).toBeVisible()

    // Check all sections have aria-labelledby
    const heroSection = page.locator('section[aria-labelledby="products-hero-title"]')
    await expect(heroSection).toBeVisible()

    const caterflowSection = page.locator('section[aria-labelledby="caterflow-title"]')
    await expect(caterflowSection).toBeVisible()

    const invenexSection = page.locator('section[aria-labelledby="invenex-erp-title"]')
    await expect(invenexSection).toBeVisible()

    // The closing "Want us to build yours?" band (was the shared SubpageCTA).
    const ctaSection = page.locator('section[aria-labelledby="build-yours-title"]')
    await expect(ctaSection).toBeVisible()
  })

  test('is responsive on mobile viewport', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 })

    // Page should still be visible and functional
    await expect(page.locator('#products-hero-title')).toBeVisible()
    await expect(page.getByTestId('caterflow-section')).toBeVisible()
    await expect(page.getByTestId('invenex-erp-section')).toBeVisible()
  })
})
