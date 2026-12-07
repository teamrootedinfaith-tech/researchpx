import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { TikTokPixel } from "@/components/tiktok-pixel";
import { DM_Sans, IBM_Plex_Mono } from "next/font/google";
import { CartProvider } from "@/components/cart-provider";
import { StockProvider } from "@/components/stock-provider";
import { CartSheet } from "@/components/cart-sheet";
import { AgeGate } from "@/components/age-gate";
import { EligibilityDialog } from "@/components/eligibility-dialog";
import { PartnerRef } from "@/components/partner-ref";
import { PromoBanner } from "@/components/promo-banner";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { site } from "@/config";
import "./globals.css";

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm",
});

const plex = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-plex",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "ResearchPX | Research peptide catalog",
    template: "%s | ResearchPX",
  },
  description: site.description,
  applicationName: "ResearchPX",
  authors: [{ name: "ResearchPX" }],
  robots: site.readyForIndexing
    ? { index: true, follow: true }
    : { index: false, follow: false, nocache: true },
  openGraph: {
    type: "website",
    siteName: "ResearchPX",
    title: "ResearchPX | Research peptide catalog",
    description: site.description,
    url: site.url,
    images: [{ url: "/images/GHK-Cu_50mg.webp", alt: "ResearchPX GHK-Cu 50 mg catalog vial" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "ResearchPX | Research peptide catalog",
    description: site.description,
    images: ["/images/GHK-Cu_50mg.webp"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${dmSans.variable} ${plex.variable} h-full font-sans antialiased`}>
      <body className="flex min-h-full flex-col bg-white font-sans text-[#14342f]">
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <StockProvider>
        <CartProvider>
          <div className="sticky top-0 z-40 max-md:bg-white/95 max-md:pt-[max(0.5rem,env(safe-area-inset-top))]">
            <div className="hidden bg-[#122e29] px-4 pt-[max(0.5rem,env(safe-area-inset-top))] pb-2 text-center text-[13px] leading-snug text-[#e7f3ea] md:block">
              <p>Research‑Grade Peptides · Trusted Nationwide</p>
            </div>
            <SiteHeader />
            <PromoBanner />
          </div>
          <main id="main" tabIndex={-1} className="flex-1 outline-none">
            {children}
          </main>
          <SiteFooter />
          <AgeGate />
          <EligibilityDialog />
          <CartSheet />
        </CartProvider>
        </StockProvider>
        <PartnerRef />
        <Analytics />
        <TikTokPixel />
      </body>
    </html>
  );
}
