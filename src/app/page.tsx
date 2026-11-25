import { ProductCard } from "@/components/product-card";
import { catalog } from "@/data/catalog";
import { optionCount } from "@/lib/catalog";
import Link from "next/link";

const featuredSlugs = ["ghk-cu", "bpc-157", "tirzepatide", "wolverine", "semaglutide", "bacteriostatic-water"];

export default function HomePage() {
  const featured = featuredSlugs
    .map((slug) => catalog.find((product) => product.slug === slug))
    .filter((product) => product !== undefined);

  return (
    <>
      <section className="mx-auto grid w-full max-w-[1380px] items-center gap-10 px-5 py-8 md:px-10 md:py-14 lg:grid-cols-[1.05fr_0.95fr]">
        <div>
          <p className="font-mono text-xs tracking-[0.18em] text-[#1b4a38]">RESEARCHPX LABORATORY CATALOG</p>
          <h1 className="mt-4 text-[3.4rem] leading-[0.88] font-semibold tracking-[-0.065em] sm:text-7xl lg:text-8xl">
            Research
            <br />
            <em className="font-serif font-normal italic">peptides.</em>
          </h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-[#3e574c]">
            Find a compound, compare vial sizes and pack counts, and review documentation before you order.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link href="/catalog/" className="inline-flex h-12 items-center rounded-lg bg-[#1b4a38] px-5 font-semibold text-white">
              Explore catalog
            </Link>
            <Link href="/help/" className="underline underline-offset-4">
              Visit customer care
            </Link>
          </div>
          <ul className="mt-10 grid gap-4 sm:grid-cols-3">
            <li>
              <p className="font-mono text-[0.68rem] tracking-[0.14em] text-[#3d8a62] uppercase">Lot reports</p>
              <p className="mt-1 text-sm leading-snug">None published yet. The documents page shows what a COA must match.</p>
            </li>
            <li>
              <p className="font-mono text-[0.68rem] tracking-[0.14em] text-[#3d8a62] uppercase">Pack logic</p>
              <p className="mt-1 text-sm leading-snug">Vial size is the amount inside. Pack size is how many vials you add.</p>
            </li>
            <li>
              <p className="font-mono text-[0.68rem] tracking-[0.14em] text-[#3d8a62] uppercase">Who may order</p>
              <p className="mt-1 text-sm leading-snug">Adults purchasing for laboratory research. Not for human or veterinary use.</p>
            </li>
          </ul>
        </div>
        <div
          className="relative aspect-[4/5] overflow-hidden rounded-[1.4rem] bg-[#0e2822] sm:aspect-square"
          role="img"
          aria-label="ResearchPX catalog vials on a laboratory stage"
        >
          <img
            src="/studio.webp"
            alt=""
            width={1100}
            height={1100}
            fetchPriority="high"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <img
            src="/images/BPC-157_10mg.webp"
            alt=""
            width={900}
            height={900}
            className="absolute bottom-[6%] left-[2%] w-[46%] -rotate-6"
          />
          <img
            src="/images/GHK-Cu_50mg.webp"
            alt=""
            width={900}
            height={900}
            fetchPriority="high"
            className="absolute bottom-[4%] left-[26%] z-10 w-[50%]"
          />
          <img
            src="/images/Tirzepatide_30mg.webp"
            alt=""
            width={900}
            height={900}
            className="absolute right-[0%] bottom-[12%] w-[40%] rotate-6"
          />
        </div>
      </section>

      <nav aria-label="Customer care shortcuts" className="mx-auto grid w-full max-w-[1380px] border-y sm:grid-cols-3">
        <Link href="/help/#packs" className="grid gap-1 px-5 py-4 hover:bg-[#edf3eb] md:px-10">
          <span className="text-sm text-[#496454]">Before you order</span>
          <span className="font-semibold">Compare vial packs</span>
        </Link>
        <Link href="/documents/" className="grid gap-1 border-y px-5 py-4 hover:bg-[#edf3eb] sm:border-x sm:border-y-0 md:px-10">
          <span className="text-sm text-[#496454]">Product documentation</span>
          <span className="font-semibold">Check a lot report</span>
        </Link>
        <Link href="/shipping/" className="grid gap-1 px-5 py-4 hover:bg-[#edf3eb] md:px-10">
          <span className="text-sm text-[#496454]">After you order</span>
          <span className="font-semibold">Shipping and delivery help</span>
        </Link>
      </nav>

      <section className="border-b bg-[#14342f] text-[#e7f3ea]">
        <div className="mx-auto grid w-full max-w-[1380px] gap-6 px-5 py-10 md:grid-cols-3 md:px-10">
          <div>
            <p className="font-mono text-[0.68rem] tracking-[0.16em] text-[#8fbfa4]">ON EVERY PAGE</p>
            <h2 className="mt-2 text-3xl text-white">A dossier, not a slogan.</h2>
          </div>
          <p className="text-sm leading-relaxed text-[#c9ddd2]">
            Each compound page carries a public identity where a record exists: sequence, formula, molecular weight, and CAS, linked to PubChem or UniProt. Missing fields stay blank.
          </p>
          <p className="text-sm leading-relaxed text-[#c9ddd2]">
            Literature notes cite PubMed papers and describe the experiment. They are not purity numbers, reviews, or instructions. Lot certificates remain marked not on file.
          </p>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1380px] px-5 py-14 md:px-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs tracking-[0.16em] text-[#1b4a38]">CATALOG</p>
            <h2 className="mt-2 text-4xl">Start with a compound</h2>
          </div>
          <Link href="/catalog/" className="underline underline-offset-4">
            View all {catalog.length} entries
          </Link>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {featured.map((product, index) => (
            <ProductCard key={product.slug} product={product} priority={index < 2} />
          ))}
        </div>
      </section>

      <section className="mx-auto grid w-full max-w-[1380px] items-center gap-8 px-5 pb-14 md:grid-cols-2 md:px-10">
        <div className="overflow-hidden rounded-2xl bg-[radial-gradient(ellipse_at_center,#fff_10%,#e7eee4_80%)]">
          <img
            src="/images/GHK-Cu_50mg_two-pack.webp"
            alt="Two ResearchPX GHK-Cu 50 mg vials, the contents of the two-pack"
            width={900}
            height={900}
            loading="lazy"
            className="mx-auto w-full max-w-md object-contain p-6"
          />
        </div>
        <div>
          <p className="font-mono text-xs tracking-[0.16em] text-[#1b4a38]">PACK SIZES</p>
          <h2 className="mt-2 text-4xl">One vial, or two.</h2>
          <p className="mt-4 max-w-xl leading-relaxed text-[#3e574c]">
            Vial size is the amount in each vial. Pack size is the number of vials in the order. For GHK-Cu, one 50 mg
            vial is $34. The $64 two-pack contains two separate 50 mg vials at $32 each. Choose the pack on the product
            page before adding it to your bag.
          </p>
          <Link href="/products/ghk-cu/" className="mt-6 inline-block underline underline-offset-4">
            Open GHK-Cu
          </Link>
        </div>
      </section>

      <section className="bg-[#14342f] text-[#e7f3ea]">
        <div className="mx-auto grid w-full max-w-[1380px] gap-8 px-5 py-14 md:grid-cols-3 md:px-10">
          <div className="md:col-span-3">
            <p className="font-mono text-xs tracking-[0.16em] text-[#8fbfa4]">WHAT THIS CATALOG CAN SHOW</p>
            <h2 className="mt-2 text-4xl text-white">Testing, shipping, and care — without invented numbers.</h2>
          </div>
          <article>
            <h3 className="text-xl text-white">Purity and COAs</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#c9ddd2]">
              {catalog.length} entries and {optionCount()} vial options are listed. Published lot reports: 0. A certificate
              will be linked only after it names the compound, lot, laboratory, date, and tests.
            </p>
            <Link href="/documents/" className="mt-3 inline-block text-sm underline underline-offset-4">
              How to read a lot report
            </Link>
          </article>
          <article>
            <h3 className="text-xl text-white">Shipping</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#c9ddd2]">
              Rates, handling time, and ship-from location are not published yet. Tracking links for UPS, USPS, and FedEx
              are ready for when a carrier number exists.
            </p>
            <Link href="/shipping/" className="mt-3 inline-block text-sm underline underline-offset-4">
              Shipping and returns
            </Link>
          </article>
          <article>
            <h3 className="text-xl text-white">If an item arrives wrong</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#c9ddd2]">
              Keep the packaging. Photograph the box, the vial label, and the item. Record the order number, product, and
              quantity. Leave personal addresses out of photos you share.
            </p>
            <Link href="/help/#damaged" className="mt-3 inline-block text-sm underline underline-offset-4">
              Prepare an item report
            </Link>
          </article>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1380px] px-5 py-14 md:px-10">
        <h2 className="text-3xl">Every catalog entry</h2>
        <ul className="mt-6 columns-1 gap-x-10 text-sm sm:columns-2 lg:columns-3">
          {catalog.map((product) => (
            <li key={product.slug} className="mb-2 break-inside-avoid">
              <Link href={`/products/${product.slug}/`} className="underline-offset-4 hover:underline">
                {product.name}
              </Link>
              <span className="text-muted-foreground"> · {product.group}</span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
