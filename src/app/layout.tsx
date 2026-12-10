import type { Viewport } from "next";
import { Inter, Space_Grotesk, Geist, Geist_Mono, Host_Grotesk, Figtree } from "next/font/google";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { defaultMetadata } from "@/lib/metadata";
import { OrganizationSchema, WebSiteSchema } from "@/components/seo";
import { ThemeProvider } from "@/components/providers/theme-provider";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
  preload: true,
  fallback: [
    "-apple-system",
    "BlinkMacSystemFont",
    "Segoe UI",
    "Roboto",
    "sans-serif",
  ],
});

// Reference design system fonts (used by the /profile company-profile page)
const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-display",
  weight: ["400", "500", "600", "700"],
});

const geist = Geist({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-geist",
});

// Redesign (Dec 2026) type: Host Grotesk for display, Figtree for text
const hostGrotesk = Host_Grotesk({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-disp",
  weight: ["300", "400", "500"],
});

const figtree = Figtree({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-text",
  weight: ["400", "500", "600"],
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-geist-mono",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#FFFFFF",
};

export const metadata = defaultMetadata;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${spaceGrotesk.variable} ${geist.variable} ${geistMono.variable} ${hostGrotesk.variable} ${figtree.variable} antialiased`}
      suppressHydrationWarning
    >
      <head>
        {/* Preconnect to external domains for performance */}
        <link rel="preconnect" href="https://cdn.sanity.io" />
        <link rel="dns-prefetch" href="https://cdn.sanity.io" />
        {/* A3: Add js-ready class so GSAP-animated elements hide only when JS is available */}
        <script
          dangerouslySetInnerHTML={{
            __html: `document.documentElement.classList.add('js-ready','js');`,
          }}
        />
      </head>
      <body className="bg-background text-foreground font-sans min-h-dvh">
        <ThemeProvider>
          <OrganizationSchema />
          <WebSiteSchema />
          {children}
          {/* Vercel Analytics & Speed Insights (AC1: Lighthouse Scores) */}
          <Analytics />
          <SpeedInsights />
        </ThemeProvider>
      </body>
    </html>
  );
}
