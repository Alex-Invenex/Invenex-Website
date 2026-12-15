// Shared data for the redesigned services pages (/services and /services/[slug]).
// Every price comes from src/lib/pricing.ts; nothing here invents a number, it only
// slices the price sheet into the groups each service shows.

import {
  TIERS,
  APP_TIERS,
  APP_CARE,
  ECOM_TIERS,
  RETAINERS,
  STRATEGY,
  type PriceSet,
} from '@/lib/pricing'

export type ServiceSlug =
  | 'platform-development'
  | 'web-development'
  | 'mobile-development'
  | 'ecommerce'
  | 'social-media'
  | 'digital-strategy'

export interface RateItem {
  name: string
  price: PriceSet
  suffix?: string
  /** One-line scope or timeline. */
  scope?: string
  /** App Care only: the row is mandatory, not an upsell. */
  required?: boolean
  /** Straight from `Tier.badge`; only the default tier carries one. */
  badge?: string
  /** For the plan cards on a service page: how long, and what is in it. */
  time?: string
  points?: string[]
}

const webTiers = TIERS.filter((t) => t.id === 'launchpad' || t.id === 'launch' || t.id === 'growth')
const platformTiers = TIERS.filter((t) => t.id === 'platform' || t.id === 'platformScale')
const mobileTiers = APP_TIERS.filter((t) => t.id !== 'appCare')

export const RATES: Record<ServiceSlug, RateItem[]> = {
  'platform-development': platformTiers.map((t) => ({ name: t.name, price: t.price, scope: t.timeline, time: t.timeline, points: t.includes })),
  'web-development': webTiers.map((t) => ({ name: t.name, price: t.price, scope: t.timeline, badge: t.badge, time: t.timeline, points: t.includes })),
  'mobile-development': [
    ...mobileTiers.map((t) => ({
      name: t.name,
      price: t.price,
      scope: t.timeline,
      time: t.timeline,
      points: [t.includesStoreSubmission ? 'App store submission included' : 'Installable web app, no store submission'],
    })),
    { name: APP_CARE.name, price: APP_CARE.price, suffix: '/mo', scope: 'Ongoing', required: true, time: 'Every month, for every app' },
  ],
  ecommerce: ECOM_TIERS.map((t) => ({ name: t.name, price: t.price, scope: t.scope[0], time: t.timeline, points: t.scope })),
  'social-media': RETAINERS.map((t) => ({ name: t.name, price: t.price, suffix: '/mo', scope: t.scope[0], time: 'Monthly', points: t.scope })),
  'digital-strategy': [
    { name: STRATEGY.sprint.name, price: STRATEGY.sprint.price, scope: STRATEGY.sprint.timeline, time: STRATEGY.sprint.timeline },
    {
      name: STRATEGY.advisory.name,
      price: STRATEGY.advisory.price,
      suffix: '/mo',
      scope: `${STRATEGY.advisory.minimumMonths}-month minimum`,
      time: `Monthly, ${STRATEGY.advisory.minimumMonths}-month minimum`,
    },
  ],
}

export interface Pic {
  src: string
  alt: string
  w: number
  h: number
  /** What the picture shows, for the caption. */
  name?: string
  label?: string
  href?: string
}

export interface ServiceMeta {
  slug: ServiceSlug
  num: string
  title: string
  /** Short name for the jump index and the "other services" list. */
  short: string
  sub: string
  /** Build services are the big chapters; ongoing ones are billed monthly. */
  kind: 'build' | 'ongoing'
  blurb: string
  tags: string[]
  /** The service card picture (public/home/work/svc-*.jpg). */
  card?: Pic
  /** Words to light in the ink description band on the detail page. */
  highlight: string[]
}

export const SERVICES: ServiceMeta[] = [
  {
    slug: 'platform-development',
    num: '01',
    title: 'Platform Development',
    short: 'Platforms',
    sub: 'Enterprise SaaS',
    kind: 'build',
    blurb:
      "Scalable SaaS platforms and internal systems. We don't just build these, we run them: CaterFlow and NeemChat are our own products, so the expensive mistakes were made at our own cost.",
    tags: ['Next.js', 'Node.js', 'PostgreSQL'],
    card: { src: '/home/work/svc-caterflow.jpg', alt: 'CaterFlow, our own catering platform, on a laptop', w: 1000, h: 800 },
    highlight: ['platforms', 'scalable'],
  },
  {
    slug: 'web-development',
    num: '02',
    title: 'Web Development',
    short: 'Websites',
    sub: 'Next.js + React',
    kind: 'build',
    blurb:
      'Custom websites and web applications built with Next.js, React and TypeScript. Fast, search-friendly and designed to turn visitors into enquiries.',
    tags: ['Next.js', 'React', 'TypeScript'],
    card: { src: '/home/work/svc-belljem.jpg', alt: 'The Belljem Homes website on a laptop and a phone', w: 1000, h: 800 },
    highlight: ['React', 'Nextjs'],
  },
  {
    slug: 'mobile-development',
    num: '03',
    title: 'Mobile App Development',
    short: 'Mobile apps',
    sub: 'iOS & Android',
    kind: 'build',
    blurb:
      'Native and cross-platform apps for iOS and Android, with smooth, responsive interfaces people enjoy using.',
    tags: ['React Native', 'iOS', 'Android'],
    card: { src: '/home/work/svc-grabtogo.jpg', alt: 'The GrabToGo app on two phones', w: 1000, h: 800 },
    highlight: ['iOS', 'Android'],
  },
  {
    slug: 'ecommerce',
    num: '04',
    title: 'E-Commerce Solutions',
    short: 'Online stores',
    sub: 'Online stores',
    kind: 'build',
    blurb:
      'End-to-end online stores and marketplaces. From the product catalogue to the checkout, built to sell.',
    tags: ['Shopify', 'WooCommerce', 'Stripe'],
    card: { src: '/home/work/svc-rootmade.jpg', alt: 'The Rootmade spice store on a laptop and a phone', w: 1000, h: 800 },
    highlight: ['sales', 'checkout'],
  },
  {
    slug: 'social-media',
    num: '05',
    title: 'Social Media Marketing',
    short: 'Social media',
    sub: 'Billed monthly',
    kind: 'ongoing',
    blurb:
      'Social media plans that grow your audience and the conversations with it. Content, ad campaigns and reporting you can act on.',
    tags: ['Instagram', 'Meta Ads', 'Analytics'],
    highlight: ['presence', 'results'],
  },
  {
    slug: 'digital-strategy',
    num: '06',
    title: 'Digital Strategy',
    short: 'Strategy',
    sub: 'Sprint or retainer',
    kind: 'ongoing',
    blurb:
      'Digital roadmaps that tie technology to business goals. Market research, competitor reviews and a plan you can deliver.',
    tags: ['Consulting', 'Analytics', 'Growth'],
    highlight: ['roadmaps', 'results'],
  },
]

export const serviceBySlug = (slug: string) => SERVICES.find((s) => s.slug === slug)

/**
 * The studio shots for each detail page. `head` sits under the page head;
 * `work` lists further client projects that really are this kind of job
 * (keys from src/lib/v2/home-data.ts, typed web / shop / app there).
 * Social media and strategy have no fitting studio shots, so they show none.
 */
export const SERVICE_PICS: Record<ServiceSlug, { head: Pic[]; work: string[] }> = {
  'platform-development': {
    head: [
      { src: '/home/work/svc-caterflow.jpg', alt: 'CaterFlow, our catering platform, on a laptop', w: 1000, h: 800, name: 'CaterFlow', label: 'Our own platform', href: '/products' },
      { src: '/home/work/prod-neemchat.jpg', alt: 'NeemChat, our WhatsApp store platform, on a laptop and a phone', w: 1200, h: 900, name: 'NeemChat', label: 'Our own platform', href: '/products' },
    ],
    work: [],
  },
  'web-development': {
    head: [{ src: '/home/stage/belljem.jpg', alt: 'The Belljem Homes website on a laptop and a phone', w: 2360, h: 1320, name: 'Belljem Homes', label: 'Villa stays', href: '/portfolio/belljem-homes' }],
    work: ['ahazz', 'sebans', 'aarentacar', 'ginger'],
  },
  'mobile-development': {
    head: [
      { src: '/home/work/grabtogo.jpg', alt: 'The GrabToGo app on two phones', w: 1600, h: 1000, name: 'GrabToGo', label: 'Deals app', href: '/portfolio/grabtogo' },
      { src: '/home/work/onmyway.jpg', alt: 'The OnMyWay car wash app on two phones', w: 1600, h: 1000, name: 'OnMyWay', label: 'Car wash app', href: '/portfolio/onmyway-ai' },
    ],
    work: [],
  },
  ecommerce: {
    head: [{ src: '/home/stage/qbyrayeesa.jpg', alt: 'The Q by Rayeesa fashion store on a laptop', w: 2400, h: 1500, name: 'Q by Rayeesa', label: 'Fashion store', href: '/portfolio/q-by-rayeesa' }],
    work: ['rootmade', 'alshahama', 'ziera'],
  },
  'social-media': { head: [], work: [] },
  'digital-strategy': { head: [], work: [] },
}
