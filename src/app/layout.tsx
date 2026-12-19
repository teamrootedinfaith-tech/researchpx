import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { TikTokPixel } from "@/components/tiktok-pixel";
import { XClick, XPixel } from "@/components/x-pixel";
import localFont from "next/font/local";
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
import { loadCompareAt, loadPriceOverrides } from "@/lib/stock-db";
import "./globals.css";
import "./dark.css";

const archivo = localFont({
  src: "../fonts/Archivo.ttf",
  variable: "--font-archivo",
  display: "swap",
  weight: "100 900",
});

const inter = localFont({
  src: "../fonts/Inter.ttf",
  variable: "--font-inter",
  display: "swap",
  weight: "100 900",
});

const jetbrains = localFont({
  src: "../fonts/JetBrainsMono.ttf",
  variable: "--font-jetbrains",
  display: "swap",
  weight: "100 800",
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

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const [initialPrices, initialCompare] = await Promise.all([
    loadPriceOverrides().catch(() => ({})),
    loadCompareAt().catch(() => ({})),
  ]);
  return (
    <html lang="en" className={`${archivo.variable} ${inter.variable} ${jetbrains.variable} h-full font-sans antialiased`}>
      <body className="store flex min-h-full flex-col bg-white font-sans text-[#0e1712]">
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <StockProvider initialPrices={initialPrices} initialCompare={initialCompare}>
        <CartProvider>
          <div className="sticky top-0 z-40 bg-[#efeee9]">
            <PromoBanner />
            <SiteHeader />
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
        <XClick />
        <XPixel />
        <Analytics />
        <TikTokPixel />
      </body>
    </html>
  );
}
