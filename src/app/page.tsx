import { FeaturedGrid } from "@/components/featured-grid";
import { BottleImage } from "@/components/bottle-image";
import { catalog } from "@/data/catalog";
import Link from "next/link";

const vials = [
  { src: "/images/hero/BPC-157_10mg.webp", name: "BPC-157", className: "left-[18%] z-0 h-[86%] -rotate-6 sm:left-[2%]", float: "home-float-slow" },
  { src: "/images/hero/Tirzepatide_30mg.webp", name: "Tirzepatide", className: "right-[18%] z-0 h-[86%] rotate-6 sm:right-[2%]", float: "home-float" },
  { src: "/images/hero/GHK-Cu_50mg.webp", name: "GHK-Cu", className: "left-1/2 z-10 h-full -translate-x-1/2", float: "home-float-fast" },
];

const ticker = [
  "GHK-Cu",
  "BPC-157",
  "Tirzepatide",
  "Wolverine",
  "Third-party COA",
  "Research only",
  "Secure checkout",
  "Discreet packs",
  "GLOW",
  "NAD+",
  "TB-500",
  "Retatrutide",
];

const trust = [
  { label: "Third-party COA", icon: "coa" },
  { label: "Research only", icon: "flask" },
  { label: "Secure checkout", icon: "lock" },
  { label: "Discreet packs", icon: "box" },
] as const;

const steps = [
  ["01", "The lot is public.", "Every posted lot carries a third-party COA. Match the compound and the lot number to the vial."],
  ["02", "Packed for the order.", "Those vials. That shipment. Packed when the order is placed."],
  ["03", "Bench only. 21+.", "Laboratory research. Not for human consumption. Not for human or veterinary use."],
];

const faqs = [
  {
    q: "What is in a pack?",
    a: "Vial size is the amount in the vial. Pack size is how many vials you take. Pick the pack on the product page, then add it.",
  },
  {
    q: "Where is the COA?",
    a: "Open the lot PDF. Match the compound and the lot number to the label. The label is not the certificate.",
  },
  {
    q: "What about shipping?",
    a: "Rates, handling time, and ship-from location are not published yet. When a tracking number exists, use the carrier named on the confirmation.",
    shipping: true,
  },
  {
    q: "What about a return?",
    a: "The return window and refund method are not published yet. If something arrives damaged or wrong, keep the packaging and send the order number with photos of the box and the vial label.",
    shipping: true,
  },
  {
    q: "Who gets in?",
    a: "Researchers 21 and older. This is a laboratory catalog. Not for human consumption. Not for human or veterinary use.",
  },
];

function TrustIcon({ name }: { name: (typeof trust)[number]["icon"] }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (name === "coa") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5">
        <path {...common} d="M7 3.5h7.5L19 8v12.5H7z" />
        <path {...common} d="M14 3.5V8h5M9 13.5l1.8 1.8L15 11" />
      </svg>
    );
  }
  if (name === "flask") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5">
        <path {...common} d="M9 3h6M10 3v6.2L5.8 18a3.2 3.2 0 0 0 2.8 4.5h6.8a3.2 3.2 0 0 0 2.8-4.5L14 9.2V3" />
      </svg>
    );
  }
  if (name === "lock") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5">
        <rect {...common} x="5" y="10.5" width="14" height="9.5" rx="1.5" />
        <path {...common} d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5">
      <path {...common} d="M3.5 8.5 12 4l8.5 4.5L12 13z" />
      <path {...common} d="M3.5 8.5V16L12 20.5 20.5 16V8.5" />
    </svg>
  );
}

export default function HomePage() {
  const counts = {
    Compounds: catalog.filter((product) => product.group === "Compounds").length,
    Blends: catalog.filter((product) => product.group === "Blends").length,
    Supplies: catalog.filter((product) => product.group === "Supplies").length,
  };

  return (
    <div className="home">
      <section className="relative overflow-hidden bg-[#14342f] text-white">
        <div className="home-hero-glow pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative mx-auto grid w-full max-w-[1200px] items-center gap-3 px-4 pt-6 pb-5 sm:gap-8 sm:px-8 sm:pt-12 sm:pb-10 lg:grid-cols-[1.05fr_0.95fr] lg:pt-16">
          <div>
            <p className="text-xs font-bold tracking-[0.15em] text-[#8fbfa4]">RUO · 21+</p>
            <h1 className="mt-2 text-[2.35rem] leading-[0.9] font-[750] tracking-[-0.07em] text-balance text-white sm:mt-3 sm:text-[clamp(3.4rem,6vw,6rem)]">
              The standard for
              <span className="mt-1 block font-normal text-[#d5efe2] italic [font-family:Georgia,serif]">serious research.</span>
            </h1>
            <p className="mt-3 max-w-md text-[0.95rem] leading-snug text-white/80 sm:text-lg">
              High-purity peptides — third-party verified and discreetly shipped. No guesswork, just documented material from a source you can trace.
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
              <Link
                href="/catalog/"
                className="inline-flex h-12 items-center justify-center rounded-[6px] bg-white px-4 text-base font-semibold text-[#14342f]"
              >
                Shop the catalog
              </Link>
              <Link
                href="/documents/"
                className="inline-flex h-12 items-center justify-center rounded-[6px] border border-white/50 px-4 text-base font-semibold text-white"
              >
                Read the COAs
              </Link>
            </div>
          </div>
          <div className="relative mx-auto h-[176px] w-full max-w-[460px] sm:h-[340px] lg:h-[440px]">
            <div className="absolute bottom-2 left-1/2 h-6 w-2/3 -translate-x-1/2 rounded-full bg-black/40 blur-md" aria-hidden="true" />
            {vials.map((vial, index) => (
              <span key={vial.src} className={`absolute bottom-0 block ${vial.className}`}>
                <img
                  src={vial.src}
                  alt={`${vial.name} research vial`}
                  width={235}
                  height={520}
                  decoding="async"
                  loading={index === 2 ? "eager" : "lazy"}
                  fetchPriority={index === 2 ? "high" : "low"}
                  className={`home-float h-full w-auto object-contain object-bottom drop-shadow-[0_18px_14px_rgb(0_0_0/0.45)] ${vial.float}`}
                />
              </span>
            ))}
          </div>
        </div>
      </section>

      <div className="home-marquee bg-[#0e2420] py-3 text-sm font-semibold tracking-wide text-white">
        <p className="sr-only">{ticker.join(". ")}</p>
        <div className="home-marquee-track" aria-hidden="true">
          {[...ticker, ...ticker].map((item, index) => (
            <span key={`${item}-${index}`} className="px-4 whitespace-nowrap">
              {item}
              <span className="px-4 text-[#438362]">/</span>
            </span>
          ))}
        </div>
      </div>

      <ul className="mx-auto grid w-full max-w-[1200px] grid-cols-2 sm:grid-cols-4">
        {trust.map((item) => (
          <li key={item.label} className="flex min-h-14 items-center gap-2 border-[#d8ded5] px-3 py-3 text-sm font-semibold max-sm:odd:border-r max-sm:[&:nth-child(-n+2)]:border-b sm:border-r sm:last:border-r-0">
            <span className="text-[#184a3c]">
              <TrustIcon name={item.icon} />
            </span>
            {item.label}
          </li>
        ))}
      </ul>

      <section className="home-rise mx-auto w-full max-w-[1200px] min-w-0 overflow-x-clip px-4 py-8 sm:px-8 sm:py-14" aria-labelledby="best-sellers">
        <div className="mb-4 flex items-end justify-between gap-3">
          <h2 id="best-sellers" className="text-[clamp(2rem,4vw,3.25rem)] font-[750] tracking-[-0.06em]">
            Best sellers
          </h2>
          <Link href="/catalog/" className="inline-flex h-11 shrink-0 items-center text-sm font-semibold underline underline-offset-4">
            See the catalog
          </Link>
        </div>
        <FeaturedGrid />
      </section>

      <section className="home-rise bg-[#14342f] text-white" aria-labelledby="shop-type">
        <div className="mx-auto w-full max-w-[1200px] px-4 py-10 sm:px-8 sm:py-14">
        <h2 id="shop-type" className="text-[clamp(2rem,4vw,3.25rem)] font-[750] tracking-[-0.06em]">
          Take your pick.
        </h2>
        <div className="mt-5 grid gap-[14px] sm:grid-cols-3">
          {(Object.keys(counts) as Array<keyof typeof counts>).map((group) => (
            <Link
              key={group}
              href={`/catalog/?group=${group}`}
              className="home-lift flex min-h-28 items-end justify-between rounded-[9px] bg-white px-5 py-5 text-[#14342f]"
            >
              <span>
                <span className="block text-xs font-bold tracking-[0.15em] text-[#48745e] uppercase">{counts[group]} listed</span>
                <span className="mt-2 block text-[1.7rem] leading-none font-[750] tracking-[-0.045em]">{group}</span>
              </span>
              <span aria-hidden="true" className="text-2xl">
                →
              </span>
            </Link>
          ))}
        </div>
        <Link
          href="/catalog/"
          className="home-lift mt-3 flex h-14 items-center justify-between rounded-[9px] bg-[#438362] px-5 text-base font-semibold text-white"
        >
          The full catalog
          <span aria-hidden="true">{catalog.length} listed</span>
        </Link>
        </div>
      </section>

      <section className="home-rise bg-white" aria-labelledby="how">
        <div className="mx-auto grid w-full max-w-[1200px] gap-8 px-4 py-10 sm:px-8 sm:py-14 lg:grid-cols-3">
          <h2 id="how" className="sr-only">
            Why ResearchPX
          </h2>
          {steps.map(([number, title, body]) => (
            <article key={number}>
              <p className="text-[3.4rem] leading-none font-[750] tracking-[-0.07em] text-[#438362] sm:text-[4.75rem]">{number}</p>
              <h3 className="mt-2 text-[1.7rem] font-[750] tracking-[-0.045em]">{title}</h3>
              <p className="mt-2 max-w-sm text-sm leading-snug text-[#3e574c]">{body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="home-rise bg-[#102823] text-white" aria-labelledby="coa-block">
        <div className="mx-auto grid w-full max-w-[1200px] items-center gap-6 px-4 py-10 sm:px-8 sm:py-14 lg:grid-cols-[1fr_240px]">
        <div>
          <p className="text-xs font-bold tracking-[0.15em] text-[#8fbfa4]">ON THE RECORD</p>
          <h2 id="coa-block" className="mt-2 text-[clamp(2rem,4vw,3.25rem)] font-[750] tracking-[-0.06em]">
            Proof, not promises.
          </h2>
          <p className="mt-3 max-w-xl text-white/80">
            The certificate names the compound, lot, laboratory, date, and tests. The label does not.
          </p>
          <Link
            href="/documents/"
            className="mt-5 inline-flex h-12 items-center rounded-[6px] bg-white px-5 font-semibold text-[#14342f]"
          >
            Open the COAs
          </Link>
        </div>
        <BottleImage
          src="/images/GHK-Cu_50mg.webp"
          alt="GHK-Cu 50 mg vial"
          sizes="220px"
          className="home-float mx-auto h-48 w-auto object-contain drop-shadow-[0_18px_14px_rgb(0_0_0/0.45)] sm:h-64"
        />
        </div>
      </section>

      <section className="home-rise mx-auto w-full max-w-[800px] px-4 py-10 sm:px-8 sm:py-14" aria-labelledby="faq">
        <h2 id="faq" className="text-[clamp(2rem,4vw,3.25rem)] font-[750] tracking-[-0.06em]">
          Straight answers.
        </h2>
        <div className="mt-3 border-t border-[#d8ded5]">
          {faqs.map((item) => (
            <details key={item.q} className="group border-b border-[#d8ded5]">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 py-3 text-base font-semibold [&::-webkit-details-marker]:hidden">
                {item.q}
                <span aria-hidden="true" className="text-xl leading-none text-[#48745e] group-open:hidden">
                  +
                </span>
                <span aria-hidden="true" className="hidden text-xl leading-none text-[#48745e] group-open:inline">
                  –
                </span>
              </summary>
              <p className="pb-4 text-sm leading-relaxed text-[#3e574c]">
                {item.a}{" "}
                {"shipping" in item && item.shipping && (
                  <Link href="/shipping/" className="underline underline-offset-4">
                    Shipping and returns
                  </Link>
                )}
              </p>
            </details>
          ))}
        </div>
      </section>

      <section className="bg-[#14342f] px-4 py-12 text-white sm:px-8">
        <p className="mx-auto max-w-[800px] text-[clamp(1.7rem,3.4vw,2.6rem)] leading-[1.05] font-[750] tracking-[-0.05em]">
          Laboratory catalog. Nothing else.
        </p>
        <p className="mx-auto mt-3 max-w-[800px] text-sm leading-relaxed text-white/75">
          For research use only. Not for human consumption. Not for human or veterinary use. 21+.
        </p>
      </section>
    </div>
  );
}
