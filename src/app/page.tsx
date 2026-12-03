import { productImage } from "@/data/catalog";
import { FeaturedGrid } from "@/components/featured-grid";
import { RestockForm } from "@/components/restock-form";
import { moneyExact } from "@/lib/catalog";
import { freeShippingThreshold, shippingMethods } from "@/lib/commerce";
import Link from "next/link";

const paidShipping = shippingMethods[0];

const chips = [
  { title: "Third-party COA", body: "Posted lots name the compound, lot, and laboratory." },
  { title: "HPLC purity", body: "The purity figure is the one printed on that certificate." },
  { title: "Coldpack Fedex 2 Day Shipping", body: `${moneyExact(paidShipping?.price ?? 0)} under ${moneyExact(freeShippingThreshold)}. Free at ${moneyExact(freeShippingThreshold)}+.` },
  { title: "Discreet packaging", body: "Packed for that order and sealed for shipment." },
];

export default function HomePage() {
  return (
    <div>
      <section className="bg-[#14342f] text-white">
        <div className="mx-auto flex w-full max-w-[980px] flex-col items-center px-4 py-12 text-center sm:py-16">
          <h1 className="max-w-[14ch] text-[2.6rem] leading-[0.95] font-bold tracking-[-0.05em] text-balance sm:text-6xl">
            Research peptides. Ready to ship.
          </h1>
          <img
            src={productImage("GHK-Cu_50mg.webp")}
            alt="ResearchPX GHK-Cu 50 mg vial"
            width={1080}
            height={1080}
            className="mt-8 h-64 w-auto object-contain sm:h-80"
          />
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link href="/catalog/" className="inline-flex h-12 items-center rounded-full bg-white px-6 font-bold text-[#14342f]">
              Shop now
            </Link>
            <Link href="/documents/" className="inline-flex h-12 items-center rounded-full border border-white/40 px-6 font-bold text-white">
              View COAs
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto grid w-full max-w-[1100px] gap-3 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4" aria-label="What we stand behind">
        {chips.map((chip) => (
          <article key={chip.title} className="rounded-2xl border border-[#e3ebe6] bg-white p-4 shadow-[0_8px_24px_rgb(20_52_47/0.06)]">
            <h2 className="text-base font-bold">{chip.title}</h2>
            <p className="mt-1 text-sm leading-snug text-[#3e574c]">{chip.body}</p>
          </article>
        ))}
      </section>

      <section className="mx-auto w-full max-w-[1200px] px-4 pb-12 sm:px-8" aria-labelledby="best-sellers">
        <div className="mb-5 flex items-end justify-between gap-3">
          <h2 id="best-sellers" className="text-3xl font-bold tracking-[-0.04em] sm:text-4xl">Best sellers</h2>
          <Link href="/catalog/" className="text-sm font-bold underline underline-offset-4">See the catalog</Link>
        </div>
        <FeaturedGrid />
      </section>

      <section className="mx-auto w-full max-w-[720px] px-4 pb-16" aria-labelledby="notes">
        <h2 id="notes" className="text-2xl font-bold">Restocks and new COAs</h2>
        <p className="mt-2 text-sm text-[#3e574c]">Leave an email for a size that returns or a new certificate. Research use only. 21+.</p>
        <RestockForm />
      </section>
    </div>
  );
}
