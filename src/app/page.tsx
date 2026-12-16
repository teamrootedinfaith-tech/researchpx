import { HomeStock, type HomeCard } from "@/components/home-stock";
import { catalog } from "@/data/catalog";
import { coaBySku } from "@/lib/coa-public";
import { vialCount } from "@/lib/catalog";
import type { Metadata } from "next";
import localFont from "next/font/local";
import Image from "next/image";
import Link from "next/link";

const instrument = localFont({
  src: [
    { path: "../fonts/InstrumentSerif-Regular.ttf", weight: "400", style: "normal" },
    { path: "../fonts/InstrumentSerif-Italic.ttf", weight: "400", style: "italic" },
  ],
  variable: "--font-instrument",
  display: "swap",
});

const homeOrder = ["px-3-rt", "px-2-tz", "klow", "glow", "wolverine", "nad-plus", "px-h20", "ghk-cu"] as const;

export const metadata: Metadata = {
  title: { absolute: "ResearchPX | Research compounds" },
  description: "Reference-grade research compounds, 3rd-party tested. Certificates of Analysis are available on request. Research use only. Not for human or veterinary use.",
  openGraph: {
    title: "ResearchPX | Research compounds",
    description: "Reference-grade research compounds, 3rd-party tested. Certificates of Analysis are available on request.",
  },
};

function homeCards(): HomeCard[] {
  return homeOrder.map((slug) => {
    const product = catalog.find((item) => item.slug === slug);
    if (!product) throw new Error(`Missing homepage product ${slug}`);
    const singles = product.options.filter((option) => vialCount(option.pack) === 1);
    const sizes = [...new Set(singles.map((option) => option.size))];
    const fromSize = singles.reduce<(typeof singles)[number] | undefined>((best, option) => {
      if (option.price == null) return best;
      if (!best || option.price < (best.price ?? Number.POSITIVE_INFINITY)) return option;
      return best;
    }, undefined);
    const printed = (fromSize && coaBySku(product)[fromSize.sku]?.purity)?.trim() || null;
    return {
      slug,
      name: product.name,
      image: `/images/home/${slug}.webp`,
      alt: `${product.name} vial`,
      sizes: product.group === "Blends" ? `${sizes.join(" · ")} · Blend` : sizes.join(" · "),
      multi: sizes.length > 1,
      sku: sizes.length > 1 ? null : (singles[0]?.sku ?? null),
      quotes: singles.map((option) => ({ sku: option.sku, price: option.price })),
      purity: printed,
    };
  });
}

function HeroCopy() {
  return (
    <>
      <p className="flex items-center gap-2.5 font-mono text-[10px] tracking-[0.12em] text-[#55585a] uppercase lg:text-[11px]">
        <span className="size-1.5 shrink-0 rounded-full bg-[#087a43]" aria-hidden="true" />
        Research compounds · 99% purity
      </p>
      <h1
        className="home-serif mt-3 text-[62px] leading-[0.92] text-[#131513] lg:mt-5 lg:text-[120px]"
        style={{ fontFamily: "var(--font-instrument), Georgia, serif", fontWeight: 400, fontStretch: "100%", letterSpacing: "-0.035em" }}
      >
        Proof in
        <br />
        every <em className="text-[#087a43]" style={{ fontStyle: "italic" }}>vial.</em>
      </h1>
      <p className="mt-3 max-w-[34rem] text-[15px] leading-normal text-[#2f332f] lg:mt-6 lg:max-w-[440px] lg:text-lg lg:leading-snug lg:text-[#3c403b]">
        Reference-grade research compounds, 3rd-party tested. COAs available on request.
      </p>
      <Link href="/catalog/" className="mt-5 inline-flex h-[52px] items-center gap-3 rounded-full bg-[#087a43] px-6 text-[15px] font-semibold text-white lg:mt-8 lg:h-[54px] lg:px-8">
        Shop the catalog <span aria-hidden="true">→</span>
      </Link>
    </>
  );
}

export default function HomePage() {
  return (
    <div className={`${instrument.variable} bg-[#efeee9] text-[#131513]`}>
      <section className="lg:relative lg:min-h-[680px] lg:overflow-hidden">
        <div className="relative aspect-[4/3] w-full lg:absolute lg:inset-0 lg:aspect-auto">
          <Image src="/images/home/hero-m.webp" alt="ResearchPX vials on travertine" fill priority sizes="100vw" className="object-cover object-[center_32%] lg:hidden" />
          <Image src="/images/home/hero.webp" alt="" fill priority sizes="100vw" className="hidden object-cover object-[72%_58%] lg:block" />
          <div className="pointer-events-none absolute inset-0 hidden bg-[linear-gradient(90deg,rgba(239,238,233,0.86)_0%,rgba(239,238,233,0.5)_34%,rgba(239,238,233,0)_56%)] lg:block" aria-hidden="true" />
        </div>
        <div className="px-5 pt-6 pb-2 lg:absolute lg:top-1/2 lg:left-[max(48px,calc((100%-1320px)/2+48px))] lg:w-[min(600px,46vw)] lg:-translate-y-[46%] lg:px-0 lg:py-0">
          <HeroCopy />
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1320px] px-4 py-11 lg:px-12 lg:py-[72px]" aria-labelledby="in-stock">
        <div className="mb-5 flex items-end justify-between gap-4 lg:mb-8">
          <div>
            <p className="font-mono text-[11px] tracking-[0.12em] text-[#55585a] uppercase">In stock</p>
            <h2 id="in-stock" className="mt-2 text-[28px] leading-tight font-bold tracking-tight lg:text-[40px]">
              Shop research compounds
            </h2>
          </div>
          <Link href="/catalog/" className="shrink-0 border-b border-[#087a43]/40 pb-0.5 text-sm font-semibold whitespace-nowrap text-[#087a43] lg:text-[15px]">
            Full catalog →
          </Link>
        </div>
        <HomeStock cards={homeCards()} />
      </section>

      <section className="border-y border-[#d8ded5]" aria-label="Why ResearchPX">
        <div className="mx-auto grid w-full max-w-[1320px] grid-cols-2 lg:flex lg:min-h-[72px] lg:items-center lg:justify-center">
          <TrustItem icon="truck">Ships within 24 hours or your order&apos;s free</TrustItem>
          <TrustItem icon="flask">3rd-party tested (Accumark Labs)</TrustItem>
          <TrustItem icon="file">COAs on request</TrustItem>
          <TrustItem icon="lock">Secure checkout</TrustItem>
        </div>
      </section>
    </div>
  );
}

function TrustItem({ icon, children }: { icon: "truck" | "flask" | "file" | "lock"; children: string }) {
  return (
    <p className="flex items-start gap-2.5 border-[#d8ded5] px-3 py-3 text-[12.5px] leading-snug font-semibold max-lg:[&:nth-child(even)]:border-l max-lg:[&:nth-child(n+3)]:border-t lg:items-center lg:border-l lg:px-8 lg:py-0 lg:text-sm lg:whitespace-nowrap lg:first:border-l-0">
      <TrustIcon name={icon} />
      <span>{children}</span>
    </p>
  );
}

function TrustIcon({ name }: { name: "truck" | "flask" | "file" | "lock" }) {
  const props = { viewBox: "0 0 24 24", width: 18, height: 18, fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true, className: "mt-0.5 shrink-0 text-[#087a43] lg:mt-0" };
  if (name === "truck") {
    return (
      <svg {...props}>
        <path d="M3 7h11v9H3z" />
        <path d="M14 10h4l3 3v3h-7z" />
        <circle cx="7" cy="17.5" r="1.7" />
        <circle cx="17.5" cy="17.5" r="1.7" />
      </svg>
    );
  }
  if (name === "flask") {
    return (
      <svg {...props}>
        <path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3" />
        <path d="M7.5 15h9" />
      </svg>
    );
  }
  if (name === "file") {
    return (
      <svg {...props}>
        <path d="M7 3h7l4 4v14H7z" />
        <path d="M14 3v4h4" />
        <path d="m9.5 14 2 2 3.5-4" />
      </svg>
    );
  }
  return (
    <svg {...props}>
      <rect x="5" y="10" width="14" height="10" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
    </svg>
  );
}
