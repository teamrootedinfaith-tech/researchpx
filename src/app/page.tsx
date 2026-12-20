import { HomeStock, type HomeCard } from "@/components/home-stock";
import { catalog } from "@/data/catalog";
import { coaBySku } from "@/lib/coa-public";
import { vialCount } from "@/lib/catalog";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

const homeOrder = ["px-3-rt", "px-2-tz", "klow", "glow", "wolverine", "nad-plus", "ghk-cu", "px-h20"] as const;

const photos: Record<string, string> = {
  "px-3-rt": "/images/solid/solid-px-3-rt.webp",
  "px-2-tz": "/images/solid/solid-px-2-tz.webp",
  klow: "/images/solid/solid-klow.webp",
  glow: "/images/GLOW_70mg.webp",
  wolverine: "/images/Wolverine_10mg.webp",
  "nad-plus": "/images/solid/solid-nad-plus.webp",
  "ghk-cu": "/images/solid/solid-ghk-cu.webp",
  "px-h20": "/images/solid/solid-px-h20.webp",
};

export const metadata: Metadata = {
  title: { absolute: "ResearchPX | Research peptides, purity verified" },
  description: "Every peptide is independently 3rd-party tested, with COAs available. Research use only. Not for human or veterinary use.",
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
      image: photos[slug] ?? product.options[0].image,
      alt: `${product.name} vial`,
      sizes: sizes.join(" · "),
      category: product.group === "Blends" ? "Blend" : product.group === "Supplies" ? "Supply" : "Compound",
      multi: sizes.length > 1,
      sku: sizes.length > 1 ? null : (singles[0]?.sku ?? null),
      quotes: singles.map((option) => ({ sku: option.sku, price: option.price })),
      purity: product.group === "Supplies" ? null : printed,
    };
  });
}

export default function HomePage() {
  return (
    <div className="bg-white text-[#0e1712]">
      <section className="bg-gradient-to-b from-[#f4f9f6] to-white">
        <div className="mx-auto grid w-full max-w-[1240px] items-center gap-8 px-5 py-10 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:py-16">
          <div>
            <p className="flex items-center gap-2 text-xs font-bold tracking-[0.12em] text-[#087a43] uppercase"><i className="size-1.5 shrink-0 rounded-full bg-[#087a43]" />Purity verified · 3rd Party Independently Tested</p>
            <h1 className="mt-4 text-[32px] leading-[1.05] font-extrabold tracking-[-0.025em] lg:text-[52px] lg:leading-[1.02]">Research Compounds,<br /><span className="text-[#087a43]">Independently<br />Tested &amp; Verified</span></h1>
            <p className="mt-4 max-w-[520px] text-base text-[#56655c] lg:text-lg">Every peptide is independently 3rd-party tested, with COAs available.</p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link href="/catalog/" className="inline-flex h-[52px] items-center justify-center rounded-[10px] bg-[#087a43] px-6 font-bold text-white">Shop compounds →</Link>
              <Link href="/lab-results/" className="inline-flex h-[52px] items-center justify-center rounded-[10px] border-[1.5px] border-[#087a43] bg-white px-6 font-bold text-[#087a43]">View lab results</Link>
            </div>
            <p className="mt-5 flex items-center gap-2 text-sm font-semibold"><i className="grid size-[18px] place-items-center rounded-full bg-[#087a43] text-[10px] text-white">✓</i>Ships within 24 hours, or your order&apos;s free</p>
          </div>
          <div className="relative mx-auto aspect-square w-full max-w-[520px] overflow-hidden rounded-[24px] bg-[#e2f0e8]">
            <Image src="/images/studio-vials/hero-home.webp" alt="GLOW, PX 3-RT, and PX 2-TZ research vials" fill priority className="object-cover" sizes="(max-width: 1024px) 100vw, 520px" />
            <div className="absolute bottom-4 left-4 flex max-w-[calc(100%-2rem)] items-center gap-3 rounded-xl bg-white px-3.5 py-3 shadow-[0_8px_28px_rgba(7,61,36,0.14)] sm:bottom-5 sm:left-5">
              <img src="/brand/px-mark.png" alt="" width={34} height={34} className="size-[34px] rounded-lg" />
              <p className="text-[13px] leading-snug"><strong className="block text-lg leading-none font-extrabold text-[#087a43]">99.879%</strong>PX 3-RT purity · 3rd Party Independently Tested</p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-[#e6e1d8]" aria-label="Why ResearchPX">
        <div className="mx-auto grid w-full max-w-[1240px] grid-cols-2 lg:grid-cols-4">
          {[
            ["COAs available", "View the lab report for each peptide"],
            ["Ships within 24 hours", "Or your order's free"],
            ["$9.99 Priority, 2–3 day", "Free on orders $200+"],
            ["Secure checkout", "Card payments by Stripe"],
          ].map(([title, detail], index) => (
            <div key={title} className={`flex gap-3 px-4 py-4 lg:px-5 lg:py-6 ${index % 2 === 1 ? "border-l border-[#e6e1d8]" : ""} ${index > 1 ? "border-t border-[#e6e1d8] lg:border-t-0" : ""} ${index > 0 ? "lg:border-l lg:border-[#e6e1d8]" : ""}`}>
              <div>
                <b className="block text-sm">{title}</b>
                <small className="text-[12.5px] text-[#56655c]">{detail}</small>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="shop" className="mx-auto w-full max-w-[1240px] px-5 py-11 lg:px-8 lg:py-[72px]">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-[30px] font-extrabold tracking-tight lg:text-[40px]">In stock now</h2>
            <p className="mt-1 text-[#56655c]">Every product listed with its measured purity.</p>
          </div>
          <Link href="/catalog/" className="font-bold text-[#087a43]">View full catalog →</Link>
        </div>
        <HomeStock cards={homeCards()} />
      </section>

      <section className="bg-[#073d24] text-white">
        <div className="mx-auto grid w-full max-w-[1240px] items-center gap-8 px-5 py-12 lg:grid-cols-[1fr_1.3fr] lg:px-8">
          <div>
            <p className="text-xs font-bold tracking-[0.12em] text-[#7fd3a6] uppercase">How we verify</p>
            <h2 className="mt-3 text-[32px] leading-none font-extrabold tracking-tight lg:text-[44px]">See the<br /><span className="text-[#7fd3a6]">lab results.</span></h2>
            <p className="mt-3 max-w-[440px] text-[#bcd6c7]">Every certificate of analysis is available on request, so you can check the purity yourself.</p>
            <Link href="/lab-results/" className="mt-6 inline-flex h-[52px] items-center rounded-[10px] bg-white px-6 font-bold text-[#073d24]">View lab results →</Link>
          </div>
          <div className="grid gap-3 lg:grid-cols-3">
            {[
              ["01", "Independent lab", "3rd Party Independently Tested for verified purity."],
              ["02", "Real purity, listed", "Shown on every product, like 99.879% for PX 3-RT."],
              ["03", "COA on every peptide", "Open it with View COA on the product page."],
            ].map(([n, title, body]) => (
              <div key={n} className="rounded-[14px] border border-white/12 bg-white/6 p-5">
                <span className="text-[28px] font-black text-[#7fd3a6]">{n}</span>
                <b className="mt-1 block">{title}</b>
                <small className="mt-1 block text-[13px] leading-snug text-[#bcd6c7]">{body}</small>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1240px] px-5 py-11 lg:px-8 lg:py-[72px]">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-[30px] font-extrabold tracking-tight lg:text-[40px]">Fast, simple shipping</h2>
            <p className="mt-1 text-[#56655c]">Every order ships within 24 hours, or it&apos;s free.</p>
          </div>
          <Link href="/shipping/" className="font-bold text-[#087a43]">Shipping details →</Link>
        </div>
        <div className="grid gap-3 lg:grid-cols-3">
          {[
            ["$9.99", "Priority, 2–3 day", "Free on orders over $200"],
            ["$29.99", "Overnight", "Next-day delivery"],
            ["24 hr", "Ships within 24 hours", "Or your order's free"],
          ].map(([price, title, detail]) => (
            <div key={title} className="flex items-center gap-4 rounded-[14px] border border-[#e6e1d8] p-5">
              <span className="min-w-[84px] text-[22px] font-extrabold text-[#087a43] lg:text-[28px]">{price}</span>
              <div><b className="block">{title}</b><small className="text-[13.5px] text-[#56655c]">{detail}</small></div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
