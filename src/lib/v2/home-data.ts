// Copy and data for the redesigned homepage, generated from design/site-mockup (index.html, data.js).
// Testimonials, reviews and the Google rating are word for word from their sources: never edit them.

export type HeroSet = { key: string; bg: string; frame: string; dark: boolean; accent: string; caustics: number; motion: number }
export type WorkItem = { key: string; name: string; what: string; url: string; type: 'web' | 'shop' | 'app'; label: string }

export const HERO_SETS: HeroSet[] = [
  {
    "key": "grabtogo",
    "bg": "#E9C6B3",
    "frame": "#E3906B",
    "dark": false,
    "accent": "#FF9466",
    "caustics": 0,
    "motion": 1
  },
  {
    "key": "lamirage",
    "bg": "#2A1626",
    "frame": "#6A4560",
    "dark": true,
    "accent": "#D4489A",
    "caustics": 0,
    "motion": 1
  },
  {
    "key": "alshahama",
    "bg": "#0C3A88",
    "frame": "#D3D9E2",
    "dark": true,
    "accent": "#3FC2FF",
    "caustics": 0,
    "motion": 0
  },
  {
    "key": "sebans",
    "bg": "#C9CED3",
    "frame": "#D9DBDE",
    "dark": false,
    "accent": "#F3F7FC",
    "caustics": 0,
    "motion": 1
  },
  {
    "key": "ziera",
    "bg": "#241A15",
    "frame": "#C9A57A",
    "dark": true,
    "accent": "#FFAE4A",
    "caustics": 0,
    "motion": 1
  }
]

export const WORK: WorkItem[] = [
  {
    "key": "belljem",
    "name": "Belljem Homes",
    "what": "Private villa stays · Thrissur, Kerala",
    "url": "https://belljem.com/",
    "type": "web",
    "label": "Villa stays"
  },
  {
    "key": "rootmade",
    "name": "Rootmade",
    "what": "Kerala spice brand store · India",
    "url": "https://rootmade.in/",
    "type": "shop",
    "label": "Spice store"
  },
  {
    "key": "sebans",
    "name": "Sebans",
    "what": "MEP contractor · Abu Dhabi",
    "url": "https://sebans.org/",
    "type": "web",
    "label": "MEP contractor"
  },
  {
    "key": "alshahama",
    "name": "Al Shahama Marine",
    "what": "Fishing and marine store · UAE",
    "url": "https://www.alshahamamarine.in/",
    "type": "shop",
    "label": "Marine store"
  },
  {
    "key": "ahazz",
    "name": "Ahazz Designs",
    "what": "Architecture studio · Dubai",
    "url": "https://www.ahazzdesigns.com/",
    "type": "web",
    "label": "Architecture"
  },
  {
    "key": "lamirage",
    "name": "La Mirage",
    "what": "Wedding and events venue · Thrissur",
    "url": "https://la-mirage.in",
    "type": "web",
    "label": "Events venue"
  },
  {
    "key": "ziera",
    "name": "Ziera Inc",
    "what": "Lighting and decor store · Sharjah",
    "url": "https://zierainc.com/",
    "type": "shop",
    "label": "Lighting store"
  },
  {
    "key": "cooltech",
    "name": "CoolTech International",
    "what": "Thermocon chillers · UAE",
    "url": "https://cooltechintl.com",
    "type": "web",
    "label": "Chillers"
  },
  {
    "key": "grabtogo",
    "name": "GrabToGo",
    "what": "Hyper-local deals app · India",
    "url": "https://www.grabtogo.in",
    "type": "app",
    "label": "Deals app"
  },
  {
    "key": "onmyway",
    "name": "OnMyWay",
    "what": "Mobile car wash app · UAE",
    "url": "https://onmyway.ai",
    "type": "app",
    "label": "Car wash app"
  },
  {
    "key": "aarentacar",
    "name": "Auto Assist",
    "what": "Car rental and limousine · Dubai",
    "url": "https://aa-rentacar.com",
    "type": "web",
    "label": "Car rental"
  },
  {
    "key": "molvexa",
    "name": "Molvexa",
    "what": "Mould design and engineering",
    "url": "https://molvexa.com",
    "type": "web",
    "label": "Engineering"
  },
  {
    "key": "babbage",
    "name": "Babbage Solutions",
    "what": "Home automation · Kerala",
    "url": "https://babbagesolutions.in",
    "type": "web",
    "label": "Home automation"
  },
  {
    "key": "emergence",
    "name": "Emergence",
    "what": "Professional services · Dubai",
    "url": "https://emergence.ae",
    "type": "web",
    "label": "Services"
  },
  {
    "key": "ginger",
    "name": "Ginger Designs",
    "what": "Interior design · Dubai",
    "url": "https://gingerdesigns.ae",
    "type": "web",
    "label": "Interiors"
  },
  {
    "key": "qbyrayeesa",
    "name": "Q by Rayeesa",
    "what": "Ethnic fashion store",
    "url": "https://qbyrayeesa.com",
    "type": "shop",
    "label": "Fashion store"
  }
]

export const workByKey = (key: string): WorkItem => {
  const w = WORK.find((x) => x.key === key)
  if (!w) throw new Error('Unknown project ' + key)
  return w
}

/** Client wall, in order. */
export const CLIENT_WALL: string[] = [
  "belljem",
  "rootmade",
  "sebans",
  "alshahama",
  "ahazz",
  "lamirage",
  "ziera",
  "cooltech",
  "grabtogo",
  "aarentacar",
  "molvexa",
  "ginger"
]

export const FEATURED = [
  {
    "key": "belljem",
    "bg": "#DBD1C3",
    "fg": "#1A1612",
    "blurb": "Private villa stays in Thrissur, booked online, with live dates and a stay that sells itself."
  },
  {
    "key": "rootmade",
    "bg": "#1F3525",
    "fg": "#F4EFE4",
    "blurb": "A spice store from Kerala, with every product, price and pack size ready for checkout."
  },
  {
    "key": "ahazz",
    "bg": "#CDD2D8",
    "fg": "#0E141A",
    "blurb": "An architecture studio in Dubai, where the projects do the talking."
  },
  {
    "key": "aarentacar",
    "bg": "#15181D",
    "fg": "#FFFFFF",
    "blurb": "Car rental and limousines in Dubai, with the whole fleet, prices and booking on one page."
  }
] as const

export const MEGA_SERVICES = [
  {
    "title": "Platform Development",
    "sub": "Enterprise SaaS",
    "img": "/home/work/svc-caterflow.jpg",
    "href": "/services/platform-development"
  },
  {
    "title": "Web Development",
    "sub": "Next.js + React",
    "img": "/home/work/svc-belljem.jpg",
    "href": "/services/web-development"
  },
  {
    "title": "Mobile Apps",
    "sub": "iOS & Android",
    "img": "/home/work/svc-grabtogo.jpg",
    "href": "/services/mobile-development"
  },
  {
    "title": "E-Commerce",
    "sub": "Online stores",
    "img": "/home/work/svc-rootmade.jpg",
    "href": "/services/ecommerce"
  }
] as const

export const SERVICES = [
  {
    "num": "01",
    "title": "Platform Development",
    "sub": "Enterprise SaaS",
    "blurb": "The system your business runs on: bookings, orders, staff, payments and reports in one place.",
    "tags": [
      "Next.js",
      "Node.js",
      "PostgreSQL"
    ],
    "img": "/home/work/svc-caterflow.jpg",
    "href": "/services/platform-development"
  },
  {
    "num": "02",
    "title": "Web Development",
    "sub": "Next.js + React",
    "blurb": "Custom websites and web applications built with Next.js, React and TypeScript. Fast, search-friendly, and designed to convert.",
    "tags": [
      "Next.js",
      "React",
      "TypeScript"
    ],
    "img": "/home/work/svc-belljem.jpg",
    "href": "/services/web-development"
  },
  {
    "num": "03",
    "title": "Mobile Apps",
    "sub": "iOS & Android",
    "blurb": "Native and cross-platform apps for iOS and Android, with smooth, responsive interfaces.",
    "tags": [
      "React Native",
      "iOS",
      "Android"
    ],
    "img": "/home/work/svc-grabtogo.jpg",
    "href": "/services/mobile-development"
  },
  {
    "num": "04",
    "title": "E-Commerce",
    "sub": "Online stores",
    "blurb": "End-to-end online stores and marketplaces, from product catalogue to checkout.",
    "tags": [
      "Shopify",
      "WooCommerce",
      "Stripe"
    ],
    "img": "/home/work/svc-rootmade.jpg",
    "href": "/services/ecommerce"
  }
] as const

export const ONGOING = [
  { title: 'Social Media Marketing', href: '/services/social-media' },
  { title: 'Digital Strategy', href: '/services/digital-strategy' },
  { title: 'See pricing', href: '/pricing' },
] as const

export const CATERFLOW_FEATURES: string[] = [
  "Order management",
  "Inventory tracking",
  "Customer portal",
  "Analytics dashboard",
  "Multi-location support",
  "Real-time notifications"
]

export const STEPS = [
  {
    "num": "01",
    "title": "Discovery",
    "sub": "Research & strategy",
    "blurb": "We get to know your business, your customers and your goals, and agree on what the first version has to do."
  },
  {
    "num": "02",
    "title": "Design",
    "sub": "UI/UX & prototyping",
    "blurb": "From wireframes to high-fidelity prototypes, interfaces that are easy to use and look like your brand."
  },
  {
    "num": "03",
    "title": "Develop",
    "sub": "Engineering & QA",
    "blurb": "Clean, scalable code with Next.js, React and modern tools. Every feature is tested before it ships."
  },
  {
    "num": "04",
    "title": "Deliver",
    "sub": "Launch & growth",
    "blurb": "Launch day is the start. We stay on for support, analytics and steady improvements."
  }
] as const

export const VOICES = [
  {
    "key": "grabtogo",
    "quote": "The platform Invenex built has become the go-to app for deals in our city. Their technical expertise and understanding of our market was exceptional.",
    "name": "Sebin Mathew",
    "company": "GrabToGo"
  },
  {
    "key": "lamirage",
    "quote": "Our online bookings have skyrocketed since launching the new website. Invenex delivered exactly what we needed.",
    "name": "Lijo Varghese",
    "company": "La Mirage"
  },
  {
    "key": "cooltech",
    "quote": "Invenex transformed our digital presence. The new website perfectly captures our brand identity and has significantly improved our lead generation.",
    "name": "Mathews Jacob",
    "company": "CoolTech International"
  },
  {
    "key": "ginger",
    "quote": "The website Invenex built for us is a work of art. It perfectly showcases our design aesthetic and has helped us attract premium clients.",
    "name": "Gayannas Merlaz",
    "company": "Ginger Designs"
  },
  {
    "key": "qbyrayeesa",
    "quote": "Invenex understood our brand vision perfectly. The online store they created is as luxurious as our physical boutique.",
    "name": "Rayeesa Absal",
    "company": "Q by Rayeesa"
  }
] as const

export const GOOGLE_RATING = { score: 5, count: 12, url: 'https://maps.google.com/?cid=18255033184029148284' } as const

export const GOOGLE_REVIEWS = [
  {
    "name": "Benny John",
    "text": "Working with this team has been an incredible experience! They built our website with a truly unique, creative design that sets us apart. Their attention to detail and vision were outstanding. I can’t wait to collaborate with them on future projects!"
  },
  {
    "name": "Gayannas Merlaz",
    "text": "Had a great experience working with Invenex for our website development. Special thanks to Mr. Alex and Jefferey for their professionalism and support throughout the project.\n\nThe team ensured timely delivery and was very accommodating with revisions and updates until everything matched our expectations. Communication was smooth and the overall process was hassle-free.\n\nHighly recommend Invenex for reliable and efficient website development services"
  },
  {
    "name": "Edwin John",
    "text": "Good experience. Provides professional and scalable apps, websites and Digital solutions. Have worked with them for a year or so, easy to communicate and provides the solution to my problems on time!"
  },
  {
    "name": "Rahul Nair",
    "text": "Had an amazing experience working with Invenex Solutions. Their team is highly skilled in digital marketing, web design and SEO. They provided excellent strategies that improved our online presence significantly."
  },
  {
    "name": "Sanish Jose",
    "text": "I had a great experience working with Invenex Solutions for Boniyem’s digital marketing and online presence. Their team demonstrated exceptional professionalism and expertise, making them one of the best digital marketers in Thrissur."
  }
] as const

export const REELS = [
  {
    "id": "DEofbAcSLyL",
    "title": "Build your brand online"
  },
  {
    "id": "DFDGYdUIhku",
    "title": "Why you need an online store"
  },
  {
    "id": "C--W-KWhMkq",
    "title": "Online clinic management"
  },
  {
    "id": "C-u0w2OBBCF",
    "title": "Client Q&A"
  },
  {
    "id": "C32ciCRvp91",
    "title": "Online growth simplified"
  }
] as const

/** The header's page links (real pages, not homepage sections). */
export const NAV_LINKS = [
  { title: 'Work', href: '/portfolio' },
  { title: 'Services', href: '/services' },
  { title: 'Products', href: '/products' },
  { title: 'About', href: '/about' },
  { title: 'Careers', href: '/careers' },
] as const

/** Extra pages in the phone menu, under the main links. */
export const MENU_EXTRA_LINKS = [
  { title: 'Pricing', href: '/pricing' },
  { title: 'Contact', href: '/contact' },
] as const
