// Visual parity check for the redesigned homepage.
//
// Screenshots the running site and the approved mockup at the same scroll
// anchors, at 1440×900 and 390×844, into shots/parity/<width>-<anchor>-{site,mock}.png.
//
//   npm run build && npx next start -p 3200 &
//   node scripts/v2-parity.mjs [siteUrl=http://localhost:3200]
//
// The mockup is served from design/site-mockup by a small static server.
// Set CHROME_PATH to use a specific Chromium build. WebGL runs on SwiftShader,
// so the 3D hero renders (slowly) on machines without a GPU.
import { chromium } from 'playwright'
import { createServer } from 'node:http'
import { readFile, mkdir } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'

const SITE = process.argv[2] || 'http://localhost:3200'
const MOCK_DIR = join(process.cwd(), 'design/site-mockup')
const OUT = join(process.cwd(), 'shots/parity')
const VIEWPORTS = [
  { name: '1440', width: 1440, height: 900 },
  { name: '390', width: 390, height: 844 },
]
// [label, selector, progress through a pinned section (only for #pin)]
const ANCHORS = [
  ['pin-0', '#pin', 0],
  ['pin-50', '#pin', 0.5],
  ['pin-100', '#pin', 1],
  ['featured', '#featured'],
  ['services', '#services'],
  ['products', '#products'],
  ['voices', '#voices'],
  ['reviews', '#reviews'],
  ['reels', '#reels'],
  ['footer', 'footer'],
]

const TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.css': 'text/css',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.mp4': 'video/mp4',
  '.json': 'application/json',
}

function serveMockup() {
  const server = createServer(async (req, res) => {
    const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '')
    const file = join(MOCK_DIR, path.endsWith('/') ? path + 'index.html' : path)
    if (!file.startsWith(MOCK_DIR)) return res.writeHead(403).end()
    try {
      const body = await readFile(file)
      res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' }).end(body)
    } catch {
      res.writeHead(404).end()
    }
  })
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)))
}

async function shoot(browser, url, vp, prefix) {
  const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } })
  page.on('pageerror', (e) => console.log(`  [${prefix}] page error: ${e.message}`))
  // skip the first-visit loader on both
  await page.addInitScript(() => sessionStorage.setItem('inx-pre', '1'))
  await page.goto(url, { waitUntil: 'networkidle', timeout: 120000 })
  await page.waitForTimeout(2500)
  for (const [label, sel, progress] of ANCHORS) {
    const y = await page.evaluate(
      ([s, p]) => {
        const el = document.querySelector(s)
        if (!el) return null
        const top = el.getBoundingClientRect().top + window.scrollY
        if (p === undefined || p === null) return top
        const h = (el.parentElement?.classList.contains('pin-spacer') ? el.parentElement : el).offsetHeight
        return top + p * Math.max(0, h - window.innerHeight)
      },
      [sel, progress],
    )
    if (y === null) {
      console.log(`  [${prefix}] ${label}: ${sel} not found`)
      continue
    }
    await page.evaluate((v) => window.scrollTo(0, v), Math.round(y))
    // long enough for each section's reveal (up to ~2.5 s with its stagger) to finish
    await page.waitForTimeout(3000)
    await page.screenshot({ path: join(OUT, `${vp.name}-${label}-${prefix}.png`) })
  }
  await page.close()
}

const server = await serveMockup()
const mockUrl = `http://127.0.0.1:${server.address().port}/index.html`
await mkdir(OUT, { recursive: true })
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
})
try {
  for (const vp of VIEWPORTS) {
    console.log(`${vp.name}px`)
    await shoot(browser, SITE + '/', vp, 'site')
    await shoot(browser, mockUrl, vp, 'mock')
  }
} finally {
  await browser.close()
  server.close()
}
console.log(`wrote ${VIEWPORTS.length * ANCHORS.length} pairs to shots/parity/`)
