import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { DM_Sans, IBM_Plex_Mono, Newsreader } from "next/font/google";
import { CartProvider } from "@/components/cart-provider";
import { CartSheet } from "@/components/cart-sheet";
import { AgeGate } from "@/components/age-gate";
import { EligibilityDialog } from "@/components/eligibility-dialog";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { site } from "@/config";
import Link from "next/link";
import "./globals.css";

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-news",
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
    <html lang="en" className={`${dmSans.variable} ${newsreader.variable} ${plex.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-white text-[#14342f]">
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <CartProvider>
          <div className="sticky top-0 z-40">
            <div className="bg-[#122e29] px-4 pt-[max(0.5rem,env(safe-area-inset-top))] pb-2 text-center text-[13px] leading-snug text-[#e7f3ea]">
              <Link href="/research-policy/">
                Research use only. Not for human or veterinary use. 21+.
              </Link>
              <p className="hidden md:block">Research‑Grade Peptides · Trusted Nationwide</p>
            </div>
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
        <Analytics />
      </body>
    </html>
  );
}
