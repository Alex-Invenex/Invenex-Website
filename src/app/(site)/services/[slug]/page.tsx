import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ServiceDetailClient } from "./service-detail-client";
import { getSiteUrl } from "@/lib/metadata";
import { BreadcrumbSchema, ServiceSchema } from "@/components/seo";
import { getCurrency } from "@/lib/get-currency";
import { CurrencyProvider } from "@/components/providers/currency-provider";
import { WorkPage } from "@/components/v2/work/work-page";

// Service data with all 6 services
interface ServiceData {
  title: string;
  description: string;
  longDescription: string;
  features: string[];
  technologies: string[];
  /**
   * SEO overrides. `title`/`description` above are on-page display copy and are
   * intentionally short and brand-led; these carry the keyword targeting.
   * Keep seoTitle under ~42 chars — the title template appends
   * " | Invenex Solutions" (20 chars) on top of it.
   */
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
}

const services: Record<string, ServiceData> = {
  "web-development": {
    title: "Web Development",
    description:
      "We build modern, fast, and scalable websites and web applications using the latest technologies.",
    longDescription: `We build websites and web apps in Next.js and React, from a three-page site that goes live in a week to a portal your staff log into every day. Every one loads fast on a phone, is set up for Google, and sends its enquiries to your email and WhatsApp.`,
    features: [
      "Custom website design and development",
      "Progressive Web Apps (PWA)",
      "E-commerce integration",
      "Content Management Systems",
      "API development and integration",
      "Performance optimization",
    ],
    technologies: [
      "Next.js",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "Node.js",
      "PostgreSQL",
    ],
    seoTitle: "Custom Web Development Services",
    seoDescription:
      "Custom web development services from Invenex Solutions — Next.js, React and TypeScript websites and web apps built for speed, SEO and scale. India-based, working worldwide.",
    keywords: [
      "custom web development services",
      "web development company in India",
      "Next.js development agency",
      "React web application development",
      "hire web developers India",
      "corporate website development India",
    ],
  },
  "mobile-development": {
    title: "Mobile App Development",
    description:
      "Native and cross-platform mobile applications that users love.",
    longDescription: `We build iPhone and Android apps from one codebase in React Native, or natively when the app needs it. We design the screens, build the backend, and take the app through App Store and Play Store review.`,
    features: [
      "iOS app development",
      "Android app development",
      "Cross-platform solutions",
      "App Store optimization",
      "Push notifications",
      "Offline-first architecture",
    ],
    technologies: ["React Native", "Swift", "Kotlin", "Firebase", "Expo"],
    seoTitle: "Mobile App Development Services",
    seoDescription:
      "iOS and Android app development with React Native and native code. Invenex Solutions builds, ships and maintains mobile apps for startups and businesses in India and worldwide.",
    keywords: [
      "mobile app development company India",
      "React Native app development services",
      "iOS app development India",
      "Android app development company",
      "hire mobile app developers",
      "cross platform app development",
    ],
  },
  "platform-development": {
    title: "Platform Development",
    description:
      "Custom SaaS platforms and enterprise solutions built to scale.",
    longDescription: `We build the system your business runs on: bookings, orders, staff, payments and reports in one place. We run two platforms of our own, CaterFlow and NeemChat, so we have already made the expensive mistakes on our own money.`,
    features: [
      "SaaS platform development",
      "Multi-tenant architecture",
      "User management systems",
      "Analytics dashboards",
      "Integration capabilities",
      "Scalable infrastructure",
    ],
    technologies: ["Next.js", "Node.js", "PostgreSQL", "Redis", "AWS", "Docker"],
    seoTitle: "Custom SaaS & Platform Development",
    seoDescription:
      "Custom SaaS platform development: multi-tenant architecture, dashboards, user management and integrations. Invenex Solutions builds internal tools and SaaS products that scale.",
    keywords: [
      "custom SaaS development company",
      "SaaS platform development services",
      "multi tenant SaaS architecture",
      "custom enterprise software development",
      "MVP development for startups",
      "offshore development team India",
    ],
  },
  ecommerce: {
    title: "E-Commerce Solutions",
    description:
      "Online stores and marketplaces that convert visitors into customers.",
    longDescription: `We build online stores on Shopify, WooCommerce or Next.js, priced by how many products you sell. Payments, stock, delivery and order emails are set up and tested before launch.`,
    features: [
      "Custom e-commerce stores",
      "Marketplace development",
      "Payment gateway integration",
      "Inventory management",
      "Order tracking",
      "Analytics and reporting",
    ],
    technologies: ["Shopify", "WooCommerce", "Next.js", "Stripe", "PayPal"],
    seoTitle: "Ecommerce Website Development",
    seoDescription:
      "Ecommerce website development on Shopify, WooCommerce and headless Next.js — payment gateways, inventory and order tracking. Online stores that convert, built in India.",
    keywords: [
      "ecommerce website development India",
      "Shopify development company India",
      "WooCommerce development services",
      "headless commerce Next.js",
      "online store development company",
      "marketplace development company",
    ],
  },
  "social-media": {
    title: "Social Media Marketing",
    description:
      "Strategic social media campaigns that grow your brand presence.",
    longDescription: `We plan, write and post your content, answer your comments and messages, and run your ads on Instagram, Facebook and LinkedIn. You get a report every month showing what the money did.`,
    features: [
      "Social media strategy",
      "Content creation",
      "Community management",
      "Paid advertising",
      "Influencer partnerships",
      "Analytics and reporting",
    ],
    technologies: [
      "Meta Business Suite",
      "LinkedIn Ads",
      "Google Ads",
      "Hootsuite",
    ],
    seoTitle: "Social Media Marketing Services",
    seoDescription:
      "Social media marketing services from Invenex Solutions: content, community management and paid campaigns on Meta, Instagram and LinkedIn — with reporting you can act on.",
    keywords: [
      "social media marketing services India",
      "social media marketing agency Kerala",
      "Instagram marketing agency India",
      "Meta ads management services",
      "LinkedIn marketing agency",
    ],
  },
  "digital-strategy": {
    title: "Digital Strategy",
    description:
      "Technology consulting and roadmapping for digital transformation.",
    longDescription: `Before you spend on a build, we look at your business, your competitors and what you already have, then write down what to build first and what it will cost. You keep the plan whether or not we build it.`,
    features: [
      "Digital transformation consulting",
      "Technology assessment",
      "Roadmap development",
      "Vendor selection",
      "Process optimization",
      "Change management",
    ],
    technologies: ["Project Management", "Business Analysis", "Data Analytics"],
    seoTitle: "Digital Transformation Consulting",
    seoDescription:
      "Digital transformation consulting: technology assessment, roadmaps, vendor selection and process automation. Invenex Solutions turns digital strategy into a delivery plan.",
    keywords: [
      "digital transformation consulting services",
      "IT consulting company India",
      "technology consulting for SMEs",
      "digital strategy agency",
      "business process automation services",
    ],
  },
};

type ServiceSlug = keyof typeof services;

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = services[slug as ServiceSlug];
  const siteUrl = getSiteUrl();

  if (!service) {
    return { title: "Service Not Found" };
  }

  const url = `${siteUrl}/services/${slug}`;
  const ogImage = `${siteUrl}/og/${slug}.jpg`;

  return {
    title: service.seoTitle,
    description: service.seoDescription,
    keywords: service.keywords,
    alternates: {
      canonical: url,
      languages: {
        "en-IN": url,
        "x-default": url,
      },
    },
    openGraph: {
      title: service.seoTitle,
      description: service.seoDescription,
      url,
      images: [{ url: ogImage, width: 1200, height: 630, alt: `${service.title} by Invenex Solutions` }],
    },
    twitter: {
      title: service.seoTitle,
      description: service.seoDescription,
      images: [ogImage],
    },
  };
}

/**
 * `/services/[slug]` is a DYNAMIC route, deliberately — the pricing section
 * on every service detail page shows real prices via `<Price>`, which reads
 * the visitor's currency from `getCurrency()`. `generateStaticParams` was
 * removed: it prerendered these pages, but `getCurrency()` reads cookies and
 * headers, which forces dynamic rendering anyway. `dynamicParams` stays at
 * its default (true), so every slug below is still served; unknown slugs
 * still resolve to `notFound()`.
 */
export default async function ServiceDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const service = services[slug as ServiceSlug];

  if (!service) {
    notFound();
  }

  const currency = await getCurrency();

  return (
    <>
      <ServiceSchema
        name={service.title}
        description={service.description}
        slug={slug}
      />
      <BreadcrumbSchema
        items={[
          { name: "Services", path: "/services" },
          { name: service.title, path: `/services/${slug}` },
        ]}
      />
      <CurrencyProvider initialCurrency={currency}>
        <WorkPage id={`service-${slug}`}>
          <ServiceDetailClient
            service={{
              ...service,
              slug,
            }}
          />
        </WorkPage>
      </CurrencyProvider>
    </>
  );
}
