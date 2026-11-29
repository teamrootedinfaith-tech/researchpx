import { preload } from "react-dom";
import { certificates } from "@/data/certificates";
import { FeaturedGrid } from "@/components/featured-grid";
import { RestockForm } from "@/components/restock-form";
import { catalog } from "@/data/catalog";
import { moneyExact } from "@/lib/catalog";
import { freeShippingThreshold, shippingMethods } from "@/lib/commerce";
import { membershipPriceSummary } from "@/lib/membership";
import Link from "next/link";

const expressShipping = shippingMethods.find((method) => method.id === "two-day");
const standardShipping = shippingMethods.find((method) => method.id === "ground");

const vials = [
  { src: "/images/hero/BPC-157_10mg.webp", name: "BPC-157", className: "left-[18%] z-0 h-[86%] -rotate-6 sm:left-[2%]", float: "home-float-slow" },
  { src: "/images/hero/Tirzepatide_30mg.webp", name: "GLP2-TZ", className: "right-[18%] z-0 h-[86%] rotate-6 sm:right-[2%]", float: "home-float" },
  { src: "/images/hero/GHK-Cu_50mg.webp", name: "GHK-Cu", className: "left-1/2 z-10 h-full -translate-x-1/2", float: "home-float-fast" },
];

function CoaPreview() {
  const lot = certificates.find((item) => item.lot === "5567" && item.productName.startsWith("GHK-Cu"));
  if (!lot) return null;
  return (
    <article className="rounded-[9px] border border-[#d8ded5] bg-white p-5 text-[#14342f] shadow-sm">
      <p className="font-mono text-[0.68rem] tracking-[0.16em] text-[#48745e] uppercase">{lot.lab}</p>
      <h3 className="mt-2 text-2xl font-[750] tracking-[-0.04em]">{lot.productName}</h3>
      <dl className="mt-4 grid gap-2 text-sm">
        <div className="flex justify-between gap-3 border-b border-[#e6ebe6] pb-2">
          <dt className="text-[#4d6558]">Lot</dt>
          <dd className="font-semibold">{lot.lot}</dd>
        </div>
        <div className="flex justify-between gap-3 border-b border-[#e6ebe6] pb-2">
          <dt className="text-[#4d6558]">Date</dt>
          <dd className="font-semibold">{lot.date}</dd>
        </div>
        <div className="flex justify-between gap-3 border-b border-[#e6ebe6] pb-2">
          <dt className="text-[#4d6558]">HPLC purity as printed</dt>
          <dd className="font-semibold">{lot.purity}%</dd>
        </div>
        <div>
          <dt className="text-[#4d6558]">Tests on this PDF</dt>
          <dd className="mt-1 font-medium">{lot.tests.join(" · ")}</dd>
        </div>
      </dl>
      <a href={lot.file} className="mt-4 inline-flex h-11 items-center text-sm font-semibold underline underline-offset-4">
        Open this lot
      </a>
    </article>
  );
}

const ticker = [
  "Third-party COA",
  "HPLC purity",
  "HPLC identity",
  "HPLC quantity",
  "Secure checkout",
  "Discreet packs",
  "Research use only",
];

const standards = [
  {
    eyebrow: "Third-party COA",
    title: "Every posted lot.",
    body: "An independent laboratory certificate names the compound, lot, date, and the HPLC results printed on it.",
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
    alt: "GLP2-TZ research vial",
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
    a: `Orders ship in 1 business day. Express 2-Day Shipping is ${moneyExact(expressShipping?.price ?? 0)} and standard tracked is ${moneyExact(standardShipping?.price ?? 0)}. Free Express 2-Day Shipping applies on orders of ${moneyExact(freeShippingThreshold)} or more, and checkout selects it. Founder members get Free Express 2-Day Shipping on every order. When a tracking number exists, use the carrier on the confirmation.`,
    shipping: true,
  },
  {
    q: "What about a return?",
    a: "If something arrives damaged or wrong, keep the packaging and send the order number with photos of the box and the vial label.",
    shipping: true,
  },
  {
    q: "What do VIP and Founder cost?",
    a: membershipPriceSummary(),
  },
  {
    q: "Who gets in?",
    a: "Researchers 21 and older. This is a laboratory catalog. Not for human consumption. Not for human or veterinary use.",
  },
];

export default function HomePage() {
  preload("/images/hero/GHK-Cu_50mg.webp", { as: "image", fetchPriority: "high" });
  preload("/images/hero/Tirzepatide_30mg.webp", { as: "image", fetchPriority: "high" });
  const listed = catalog.filter((product) => !["kisspeptin-10", "cjc-1295-no-dac"].includes(product.slug));
  const counts = {
    Compounds: listed.filter((product) => product.group === "Compounds").length,
    Blends: listed.filter((product) => product.group === "Blends").length,
    Supplies: listed.filter((product) => product.group === "Supplies").length,
  };

  return (
    <div className="home">
      <section className="relative overflow-hidden bg-[#14342f] text-white">
        <div className="home-hero-glow pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative mx-auto grid w-full max-w-[1200px] items-center gap-3 px-4 pt-6 pb-5 sm:gap-8 sm:px-8 sm:pt-12 sm:pb-10 lg:grid-cols-[1.05fr_0.95fr] lg:pt-16">
          <div>
            <p className="text-xs font-bold tracking-[0.15em] text-[#8fbfa4]">RUO · 21+</p>
            <h1 className="mt-2 text-[2.35rem] leading-[0.9] font-[750] tracking-[-0.07em] text-balance text-white sm:mt-3 sm:text-[clamp(3.4rem,6vw,6rem)]">
              Every lot
              <span className="mt-1 block font-normal text-[#d5efe2] italic [font-family:Georgia,serif]">on the record.</span>
            </h1>
            <p className="mt-3 max-w-md text-[0.95rem] leading-snug text-white/80 sm:text-lg">
              Independent third-party lab certificates, published per lot. HPLC purity, identity, and quantity as printed. Sealed and discreet.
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
          <div className="relative mx-auto h-[168px] w-full max-w-[460px] sm:h-[340px] lg:h-[440px]">
            <div className="absolute bottom-2 left-1/2 h-6 w-2/3 -translate-x-1/2 rounded-full bg-black/40 blur-md" aria-hidden="true" />
            {vials.map((vial, index) => (
              <span key={vial.src} className={`absolute bottom-0 block ${vial.className}`}>
                <img
                  src={vial.src}
                  alt={`${vial.name} research vial`}
                  width={235}
                  height={520}
                  decoding="async"
                  loading={index === 0 ? "lazy" : "eager"}
                  fetchPriority={index === 0 ? "low" : "high"}
                  className="h-full max-h-full w-auto max-w-full object-contain object-bottom"
                />
              </span>
            ))}
          </div>
        </div>
      </section>

      <div className="home-marquee bg-[#0e2420] py-3 text-sm font-semibold tracking-wide text-white">
        <p className="sr-only">{ticker.join(". ")}</p>
        <div className="home-marquee-track" aria-hidden="true">
          {[...ticker, ...ticker, ...ticker, ...ticker].map((item, index) => (
            <span key={`${item}-${index}`} className="px-4 whitespace-nowrap">
              {item}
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
          <span aria-hidden="true">{listed.length} listed</span>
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
        <div className="mx-auto grid w-full max-w-[1200px] items-center gap-6 px-4 py-10 sm:px-8 sm:py-14 lg:grid-cols-[1fr_minmax(260px,340px)]">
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
        <CoaPreview />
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
