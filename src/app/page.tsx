import { FeaturedGrid } from "@/components/featured-grid";
import { RestockForm } from "@/components/restock-form";
import { BottleImage } from "@/components/bottle-image";
import { catalog } from "@/data/catalog";
import Link from "next/link";

const vials = [
  { src: "/images/hero/BPC-157_10mg.webp", name: "BPC-157", className: "left-[18%] z-0 h-[86%] -rotate-6 sm:left-[2%]", float: "home-float-slow" },
  { src: "/images/hero/Tirzepatide_30mg.webp", name: "Tirzepatide", className: "right-[18%] z-0 h-[86%] rotate-6 sm:right-[2%]", float: "home-float" },
  { src: "/images/hero/GHK-Cu_50mg.webp", name: "GHK-Cu", className: "left-1/2 z-10 h-full -translate-x-1/2", float: "home-float-fast" },
];

const products = ["GHK-Cu", "BPC-157", "Tirzepatide", "Wolverine", "GLOW", "NAD+", "TB-500", "Retatrutide"];

const trust = [
  { label: "Third-party COA", icon: "coa" },
  { label: "Secure checkout", icon: "lock" },
  { label: "Discreet packs", icon: "box" },
  { label: "Research use only", icon: "flask" },
] as const;

const ticker = products.flatMap((name, index) => [name, trust[index % trust.length]]);

const standards = [
  {
    eyebrow: "Third-party COA",
    title: "Every posted lot.",
    body: "A third-party certificate names the compound, lot, laboratory, date, and tests.",
    href: "/documents/",
    link: "See the COAs",
    src: "/images/hero/GHK-Cu_50mg.webp",
    alt: "GHK-Cu research vial",
  },
  {
    eyebrow: "Packed to order",
    title: "Sealed and discreet.",
    body: "Packed for that shipment. Tracking follows the carrier named on the confirmation.",
    href: "/shipping/",
    link: "Shipping details",
    src: "/images/hero/BPC-157_10mg.webp",
    alt: "BPC-157 research vial",
  },
  {
    eyebrow: "Lot on file",
    title: "Trace the vial.",
    body: "Match the lot on the label to the certificate. The label is not the file.",
    href: "/documents/",
    link: "Open the lots",
    src: "/images/hero/Tirzepatide_30mg.webp",
    alt: "Tirzepatide research vial",
  },
];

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
      <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4">
        <path {...common} d="M7 3.5h7.5L19 8v12.5H7z" />
        <path {...common} d="M14 3.5V8h5M9 13.5l1.8 1.8L15 11" />
      </svg>
    );
  }
  if (name === "flask") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4">
        <path {...common} d="M9 3h6M10 3v6.2L5.8 18a3.2 3.2 0 0 0 2.8 4.5h6.8a3.2 3.2 0 0 0 2.8-4.5L14 9.2V3" />
      </svg>
    );
  }
  if (name === "lock") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4">
        <rect {...common} x="5" y="10.5" width="14" height="9.5" rx="1.5" />
        <path {...common} d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4">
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
        <p className="sr-only">{ticker.map((item) => (typeof item === "string" ? item : item.label)).join(". ")}</p>
        <div className="home-marquee-track" aria-hidden="true">
          {[...ticker, ...ticker].map((item, index) => (
            <span key={index} className="inline-flex items-center gap-2 px-4 whitespace-nowrap">
              {typeof item === "string" ? (
                item
              ) : (
                <>
                  <span className="text-[#8fbfa4]">
                    <TrustIcon name={item.icon} />
                  </span>
                  {item.label}
                </>
              )}
              <span className="pl-4 text-[#438362]">/</span>
            </span>
          ))}
        </div>
      </div>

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

      <section className="bg-[#070f0d] text-white" aria-labelledby="standard">
        <div className="mx-auto w-full max-w-[1200px] px-4 py-12 sm:px-8 sm:py-16">
          <p className="text-center font-mono text-[0.68rem] font-medium tracking-[0.18em] text-[#8fbfa4]">THE RESEARCHPX STANDARD</p>
          <h2 id="standard" className="mx-auto mt-3 max-w-[16ch] text-center text-[clamp(2rem,4.4vw,3.4rem)] font-[750] tracking-[-0.06em]">
            Built different. Proven on paper.
          </h2>
          <div className="mt-8 grid gap-4 lg:grid-cols-3">
            {standards.map((card) => (
              <article key={card.title} className="relative flex min-h-[24rem] flex-col justify-end overflow-hidden rounded-[9px] border border-white/15 p-6 sm:min-h-[32rem]">
                <img
                  src={card.src}
                  alt=""
                  width={235}
                  height={520}
                  loading="lazy"
                  decoding="async"
                  className="pointer-events-none absolute top-4 left-1/2 h-[58%] w-auto -translate-x-1/2 object-contain"
                />
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_24%,rgb(67_131_98/0.5),transparent_54%)]" aria-hidden="true" />
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,transparent_30%,rgb(7_15_13/0.72)_78%)]" aria-hidden="true" />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[58%] bg-gradient-to-t from-[#070f0d] via-[#070f0d]/88 to-transparent" aria-hidden="true" />
                <div className="relative">
                  <p className="font-mono text-[0.68rem] tracking-[0.16em] text-[#8fbfa4] uppercase">{card.eyebrow}</p>
                  <h3 className="mt-2 text-[1.7rem] font-[750] tracking-[-0.045em]">{card.title}</h3>
                  <p className="mt-2 max-w-[32ch] text-sm leading-snug text-white/80">{card.body}</p>
                  <Link href={card.href} className="mt-4 inline-flex min-h-11 items-center text-xs font-semibold tracking-[0.14em] uppercase underline underline-offset-4">
                    {card.link} <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </article>
            ))}
          </div>
          <div className="mt-4 grid overflow-hidden rounded-[9px] border border-white/15 lg:mt-6 lg:grid-cols-2">
            <div className="relative flex min-h-[220px] items-end justify-center bg-[#10241f] py-6">
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_60%,rgb(67_131_98/0.45),transparent_58%)]" aria-hidden="true" />
              <img
                src="/images/hero/GHK-Cu_50mg.webp"
                alt="GHK-Cu research vial"
                width={235}
                height={520}
                loading="lazy"
                decoding="async"
                className="relative h-52 w-auto object-contain drop-shadow-[0_18px_16px_rgb(0_0_0/0.55)] sm:h-72"
              />
            </div>
            <div className="flex flex-col justify-center px-6 py-8 sm:px-10">
              <p className="font-mono text-[0.68rem] tracking-[0.16em] text-[#8fbfa4]">WHY RESEARCHPX</p>
              <h3 className="mt-3 text-[clamp(1.6rem,3vw,2.35rem)] leading-[1.05] font-[750] tracking-[-0.04em] uppercase">
                Documented lot by lot.
              </h3>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-white/80">
                Posted lots carry a third-party COA. Each order is packed to order, sealed, and discreet. Research use only. 21+.
              </p>
              <Link href="/catalog/" className="mt-5 inline-flex h-12 w-fit items-center rounded-[6px] bg-white px-5 font-semibold text-[#14342f]">
                Shop the catalog
              </Link>
            </div>
          </div>
        </div>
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

      <div className="home-marquee border-y border-[#d8ded5] bg-white py-3 text-sm font-semibold tracking-wide text-[#14342f]">
        <p className="sr-only">HPLC purity. HPLC identity. HPLC quantity. Printed on every posted certificate.</p>
        <div className="home-marquee-track" aria-hidden="true">
          {Array.from({ length: 8 }).flatMap((_, copy) =>
            ["HPLC purity", "HPLC identity", "HPLC quantity"].map((item) => (
              <span key={`${item}-${copy}`} className="px-4 whitespace-nowrap">
                {item}
                <span className="pl-4 text-[#438362]">/</span>
              </span>
            )),
          )}
        </div>
      </div>

      <section className="mx-auto w-full max-w-[1200px] px-4 py-10 sm:px-8 sm:py-14" aria-labelledby="every-coa">
        <p className="font-mono text-[0.68rem] tracking-[0.16em] text-[#48745e]">WHAT’S ON EVERY COA</p>
        <h2 id="every-coa" className="mt-2 max-w-[16ch] text-[clamp(2rem,4vw,3.25rem)] font-[750] tracking-[-0.06em]">
          Three lines. Every posted lot.
        </h2>
        <ol className="mt-6 grid gap-4 sm:grid-cols-3">
          {[
            ["01", "HPLC purity", "The percentage of the sample that the laboratory reported as the named compound."],
            ["02", "HPLC identity", "The laboratory’s identity result for that lot, printed on the same PDF."],
            ["03", "HPLC quantity", "The measured amount on the certificate, next to the labeled size."],
          ].map(([n, title, body]) => (
            <li key={n} className="rounded-[9px] border border-[#d8ded5] bg-white p-5">
              <p className="text-3xl font-[750] tracking-[-0.06em] text-[#438362]">{n}</p>
              <h3 className="mt-2 text-xl font-[750] tracking-[-0.04em]">{title}</h3>
              <p className="mt-2 text-sm leading-snug text-[#3e574c]">{body}</p>
            </li>
          ))}
        </ol>
        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-[#4d6558]">
          Some posted lots also print endotoxin (LAL), a sterility screen, or heavy metals. Those lines are on the PDF only when the laboratory ran them. They are not on every certificate.
        </p>
      </section>

      <section className="border-y border-[#d8ded5] bg-[#f6f7f5]" aria-labelledby="lot-path">
        <div className="mx-auto grid w-full max-w-[1200px] gap-6 px-4 py-10 sm:px-8 sm:py-14 lg:grid-cols-4">
          <h2 id="lot-path" className="sr-only">
            From lot to published COA
          </h2>
          {[
            ["01", "Supplier lot", "The lot number is the one printed on the supplier certificate."],
            ["02", "Third-party test", "An outside laboratory runs the tests named on that PDF."],
            ["03", "Results posted", "The PDF is published here under that lot number."],
            ["04", "Ships sealed", "The order is packed for that shipment, sealed, and discreet. No ship date is promised."],
          ].map(([n, title, body]) => (
            <article key={n}>
              <p className="font-mono text-xs tracking-[0.16em] text-[#48745e]">{n}</p>
              <h3 className="mt-2 text-xl font-[750] tracking-[-0.04em]">{title}</h3>
              <p className="mt-2 text-sm leading-snug text-[#3e574c]">{body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-[800px] px-4 py-10 sm:px-8" aria-labelledby="notes">
        <p className="font-mono text-[0.68rem] tracking-[0.16em] text-[#48745e]">NOTES</p>
        <h2 id="notes" className="mt-2 text-[clamp(1.8rem,4vw,2.6rem)] font-[750] tracking-[-0.05em]">
          Restocks and new COAs.
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-[#3e574c]">
          Leave an email. We use it when a size is back or a new certificate is posted. No monthly promise. Research use only. 21+.
        </p>
        <RestockForm />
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
