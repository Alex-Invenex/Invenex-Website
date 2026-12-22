// Work-case data for the Work pages. Edit it here: the mockup file it was first generated from still
// holds claims that were taken down on 2026-12-22 (made-up results, wrong tech). Publish a number
// only when the client or a public source backs it up.

export type WorkType = 'web' | 'shop' | 'app'
export type WorkCase = {
  key: string; slug: string; name: string; what: string; label: string; url: string; type: WorkType
  bg: string; dark: boolean; feat: boolean // field colour, light text?, wide feature shot?
  full: boolean; excerpt: string
  challenge?: string; solution?: string; tech?: string[]
  gallery: string[] // public paths, e.g. '/portfolio/grabtogo.webp'
  quote?: { quote: string; author: string; role: string }
}

export const WORK_CASES: WorkCase[] = [
  {
    "key": "belljem",
    "slug": "belljem-homes",
    "name": "Belljem Homes",
    "what": "Private villa stays · Thrissur, Kerala",
    "url": "https://belljem.com/",
    "type": "web",
    "label": "Villa stays",
    "bg": "#DBD1C3",
    "dark": false,
    "full": false,
    "excerpt": "Private villa stays in Thrissur, booked online, with live dates and a stay that sells itself.",
    "feat": true,
    "gallery": [
      "/portfolio/belljem-live-1.jpg",
      "/portfolio/belljem-live-2.jpg"
    ]
  },
  {
    "key": "rootmade",
    "slug": "rootmade",
    "name": "Rootmade",
    "what": "Kerala spice brand store · India",
    "url": "https://rootmade.in/",
    "type": "shop",
    "label": "Spice store",
    "bg": "#1F3525",
    "dark": true,
    "full": false,
    "excerpt": "A spice store from Kerala, with every product, price and pack size ready for checkout.",
    "feat": true,
    "gallery": [
      "/portfolio/rootmade-live-1.jpg",
      "/portfolio/rootmade-live-2.jpg"
    ]
  },
  {
    "key": "sebans",
    "slug": "sebans",
    "name": "Sebans",
    "what": "MEP contractor · Abu Dhabi",
    "url": "https://sebans.org/",
    "type": "web",
    "label": "MEP contractor",
    "bg": "#BBBEC3",
    "dark": false,
    "full": false,
    "excerpt": "The website for Sebans, an MEP contractor in Abu Dhabi.",
    "feat": false,
    "gallery": [
      "/portfolio/sebans-live-1.jpg",
      "/portfolio/sebans-live-2.jpg"
    ]
  },
  {
    "key": "alshahama",
    "slug": "alshahama-marine",
    "name": "Al Shahama Marine",
    "what": "Fishing and marine store · UAE",
    "url": "https://www.alshahamamarine.in/",
    "type": "shop",
    "label": "Marine store",
    "bg": "#0D3D85",
    "dark": true,
    "full": false,
    "excerpt": "The online store for Al Shahama Marine, a fishing and marine shop in the UAE.",
    "gallery": [
      "/portfolio/alshahama-marine-new-1.png",
      "/portfolio/alshahama-marine-new-2.png",
      "/portfolio/alshahama-marine-new-3.png"
    ],
    "feat": false
  },
  {
    "key": "ahazz",
    "slug": "ahazz-designs",
    "name": "Ahazz Designs",
    "what": "Architecture studio · Dubai",
    "url": "https://www.ahazzdesigns.com/",
    "type": "web",
    "label": "Architecture",
    "bg": "#CDD2D8",
    "dark": false,
    "full": false,
    "excerpt": "The website for Ahazz Designs, an architecture studio in Dubai.",
    "gallery": [
      "/portfolio/ahazz-designs.webp",
      "/portfolio/ahazz-designs-2.webp"
    ],
    "feat": true
  },
  {
    "key": "lamirage",
    "slug": "la-mirage",
    "name": "La Mirage",
    "what": "Wedding and events venue · Thrissur",
    "url": "https://la-mirage.in",
    "type": "web",
    "label": "Events venue",
    "bg": "#32162A",
    "dark": true,
    "full": false,
    "excerpt": "The website for La Mirage, a wedding and events venue in Thrissur.",
    "gallery": [
      "/portfolio/la-mirage.webp",
      "/portfolio/la-mirage-2.webp"
    ],
    "quote": {
      "quote": "Our online bookings have skyrocketed since launching the new website. Invenex delivered exactly what we needed.",
      "author": "Lijo Varghese",
      "role": "Founder, La Mirage"
    },
    "feat": false
  },
  {
    "key": "ziera",
    "slug": "ziera-inc",
    "name": "Ziera Inc",
    "what": "Lighting and decor store · Sharjah",
    "url": "https://zierainc.com/",
    "type": "shop",
    "label": "Lighting store",
    "bg": "#332315",
    "dark": true,
    "full": true,
    "excerpt": "Online retail platform with advanced product filtering, customer reviews, and integrated payment solutions.",
    "challenge": "Ziera sold LED lighting through a store that was slow to load and couldn't handle product variants, so customers called to ask questions the site should have answered.",
    "solution": "A rebuilt storefront with full variant support, a shorter payment flow, and inventory syncing to their existing system.",
    "tech": [
      "Next.js",
      "Stripe",
      "PostgreSQL",
      "Redis",
      "AWS"
    ],
    "gallery": [
      "/portfolio/zierainc.webp",
      "/portfolio/zierainc-2.webp"
    ],
    "feat": false
  },
  {
    "key": "cooltech",
    "slug": "cooltech-international",
    "name": "CoolTech International",
    "what": "Thermocon chillers · UAE",
    "url": "https://cooltechintl.com",
    "type": "web",
    "label": "Chillers",
    "bg": "#C3CED4",
    "dark": false,
    "full": false,
    "excerpt": "The website for CoolTech International, which sells Thermocon chillers in the UAE.",
    "gallery": [
      "/portfolio/cooltech-international.webp",
      "/portfolio/cooltech-international-2.webp"
    ],
    "quote": {
      "quote": "Invenex transformed our digital presence. The new website perfectly captures our brand identity and has significantly improved our lead generation.",
      "author": "Mathews Jacob",
      "role": "Founder, CoolTech International"
    },
    "feat": false
  },
  {
    "key": "grabtogo",
    "slug": "grabtogo",
    "name": "GrabToGo",
    "what": "Hyper-local deals app · India",
    "url": "https://www.grabtogo.in",
    "type": "app",
    "label": "Deals app",
    "bg": "#D7B8A9",
    "dark": false,
    "full": true,
    "excerpt": "Deals and offers aggregation platform helping users discover the best local promotions and discounts.",
    "challenge": "GrabToGo wanted to become the go-to app for local deals, but merchants had no way to list offers at scale and shoppers had no way to find the ones actually relevant to them.",
    "solution": "A full-stack, two-sided marketplace — merchant onboarding, deal management, and a consumer app with location-based recommendations. It's backed by an admin dashboard for merchants and push notifications for expiring offers.",
    "tech": [
      "React Native",
      "Node.js",
      "PostgreSQL",
      "Firebase",
      "AWS"
    ],
    "gallery": [
      "/portfolio/grabtogo.webp",
      "/portfolio/grabtogo-2.webp"
    ],
    "quote": {
      "quote": "The platform Invenex built has become the go-to app for deals in our city. Their technical expertise and understanding of our market was exceptional.",
      "author": "Sebin Mathew",
      "role": "Founder, GrabToGo"
    },
    "feat": false
  },
  {
    "key": "molvexa",
    "slug": "molvexa",
    "name": "Molvexa",
    "what": "Mould design and engineering",
    "url": "https://molvexa.com",
    "type": "web",
    "label": "Engineering",
    "bg": "#1A2D45",
    "dark": true,
    "full": true,
    "excerpt": "Modern corporate website with clean aesthetics and comprehensive business information architecture.",
    "challenge": "Molvexa required a corporate website that could clearly present their diverse service offerings while maintaining a unified brand identity. They needed a site that would scale as they expanded into new markets.",
    "solution": "We created a modular website architecture that allows for easy expansion of service pages and regional content. The design system ensures brand consistency across all pages while the flexible CMS enables the team to manage content independently.",
    "tech": [
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "Strapi"
    ],
    "gallery": [
      "/portfolio/molvexa.webp",
      "/portfolio/molvexa-2.webp"
    ],
    "feat": false
  },
  {
    "key": "babbage",
    "slug": "babbage-solutions",
    "name": "Babbage Solutions",
    "what": "Home automation · Kerala",
    "url": "https://babbagesolutions.in",
    "type": "web",
    "label": "Home automation",
    "bg": "#C6CDD5",
    "dark": false,
    "full": false,
    "excerpt": "The website for Babbage Solutions, a home automation company in Kerala.",
    "gallery": [
      "/portfolio/babbage-solutions.webp",
      "/portfolio/babbagesolutions-2.webp"
    ],
    "feat": false
  },
  {
    "key": "emergence",
    "slug": "emergence",
    "name": "Emergence",
    "what": "Professional services · Dubai",
    "url": "https://emergence.ae",
    "type": "web",
    "label": "Services",
    "bg": "#D3CFC6",
    "dark": false,
    "full": false,
    "excerpt": "The website for Emergence, a professional services company in Dubai.",
    "gallery": [
      "/portfolio/emergence.webp",
      "/portfolio/emergence-2.webp"
    ],
    "feat": false
  }
]

export function caseBySlug(slug: string): WorkCase | undefined {
  return WORK_CASES.find((c) => c.slug === slug)
}

export function caseByKey(key: string): WorkCase {
  const c = WORK_CASES.find((x) => x.key === key)
  if (!c) throw new Error(`Unknown work case key: ${key}`)
  return c
}

export function nextCase(slug: string): WorkCase {
  const i = WORK_CASES.findIndex((c) => c.slug === slug)
  return WORK_CASES[(i + 1) % WORK_CASES.length]
}

export function heroShot(c: WorkCase): string {
  return c.feat ? `/home/feat/${c.key}.jpg` : `/home/work/${c.key}.jpg`
}

export const TYPE_NOUN: Record<WorkType, string> = { web: 'website', shop: 'online store', app: 'app' }
export const TYPE_FILTER: Record<WorkType, string> = { web: 'Websites', shop: 'Online stores', app: 'Apps' }
