import { FeaturedGrid } from "@/components/featured-grid";
import { productImage } from "@/data/catalog";
import { moneyExact } from "@/lib/catalog";
import { freeShippingThreshold, shippingMethods } from "@/lib/commerce";
import Link from "next/link";

const paidShipping = shippingMethods[0];

const chips = [
  {
    title: "Third-party COA",
    body: "Posted lots name the compound, lot, and laboratory.",
    icon: (
      <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
        <path d="M7 3.5h7.2L19 8.2V20.5H7V3.5Z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M14.2 3.5V8.2H19" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M9.5 13h5M9.5 16.5h5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    title: "HPLC purity",
    body: "The purity figure is the one printed on that certificate.",
    icon: (
      <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
        <path d="M9 3.5h6l.8 3.2H8.2L9 3.5Z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M8.2 6.7 5.5 20.5h13L15.8 6.7" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="m9.8 14.2 1.7 1.7 3.3-3.6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: "Coldpack Fedex 2 Day Shipping",
    body: `${moneyExact(paidShipping?.price ?? 0)} under ${moneyExact(freeShippingThreshold)}. Free at ${moneyExact(freeShippingThreshold)}+.`,
    icon: (
      <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
        <path d="M3.5 16.2h11.2V8.2H8.6L3.5 11.6v4.6Z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M14.7 11.2h3.4l2.4 3v2H14.7" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
        <circle cx="7.2" cy="18.3" r="1.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <circle cx="17.4" cy="18.3" r="1.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
      </svg>
    ),
  },
  {
    title: "Discreet packaging",
    body: "Packed for that order and sealed for shipment.",
    icon: (
      <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
        <path d="M4.5 8.2 12 4.5l7.5 3.7v8.6L12 20.5 4.5 16.8V8.2Z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M12 20.5V12M12 12 4.5 8.2M12 12l7.5-3.8" fill="none" stroke="currentColor" strokeWidth="1.6" />
      </svg>
    ),
  },
];

export default function HomePage() {
  return (
    <div className="bg-[#f6f7f5]">
      <section className="relative overflow-hidden bg-[linear-gradient(180deg,#e6ebe6_0%,#f0f3f0_42%,#f6f7f5_100%)]">
        <div className="pointer-events-none absolute top-[8%] right-[-8%] h-[90%] w-[70%] bg-[radial-gradient(ellipse_at_center,#d8ded5_0%,rgb(216_222_213/0.35)_42%,transparent_70%)]" aria-hidden="true" />
        <div className="relative mx-auto grid w-full max-w-[1200px] items-center gap-3 px-5 py-9 text-center md:grid-cols-[minmax(320px,0.9fr)_minmax(440px,1.1fr)] md:px-8 md:py-14 md:text-left">
          <div>
            <h1 className="text-[2.55rem] leading-[0.95] font-bold tracking-[-0.05em] text-balance text-[#14342f] md:text-[4.15rem]">
              Research peptides.
              <br />
              Ready to ship.
            </h1>
            <p className="mt-4 text-[1.05rem] font-medium text-[#3e574c] md:mt-5 md:text-[1.15rem]">
              Independently tested. Packed and ready to ship.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3 md:mt-8 md:justify-start">
              <Link href="/catalog/" className="inline-flex h-12 items-center rounded-full bg-[#14342f] px-6 text-[15px] font-bold text-white">
                Shop now
              </Link>
              <Link href="/documents/" className="inline-flex h-12 items-center rounded-full px-6 text-[15px] font-bold text-[#14342f] shadow-[inset_0_0_0_1.5px_#14342f]">
                View COAs
              </Link>
            </div>
          </div>
          <img
            src={productImage("hero-vials.webp")}
            alt="ResearchPX BPC-157, PX 3-RT, and GHK-Cu vials"
            width={1060}
            height={922}
            className="mx-auto block h-auto w-full max-w-[560px] md:max-w-none"
          />
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1200px] px-5 pt-7 pb-2 md:px-8" aria-labelledby="best-sellers">
        <div className="mb-5 flex items-end justify-between gap-3">
          <h2 id="best-sellers" className="text-[1.85rem] leading-none font-bold tracking-[-0.04em] md:text-[2.25rem]">Best sellers</h2>
          <Link href="/catalog/" className="text-sm font-bold whitespace-nowrap underline underline-offset-4">See the catalog</Link>
        </div>
        <FeaturedGrid />
      </section>

      <section className="mx-auto grid w-full max-w-[1200px] gap-3 px-5 py-9 md:grid-cols-4 md:gap-3.5 md:px-8 md:py-12" aria-label="What we stand behind">
        {chips.map((chip) => (
          <article key={chip.title} className="rounded-2xl border border-[#e3ebe6] bg-white p-5 shadow-[0_8px_24px_rgb(20_52_47/0.06)]">
            <span className="mb-3 inline-flex size-9 items-center justify-center rounded-[10px] bg-[#e7f3ea] text-[#184a3c]">{chip.icon}</span>
            <h2 className="text-[15px] leading-tight font-bold tracking-[-0.02em] text-balance md:text-base">{chip.title}</h2>
            <p className="mt-1 text-[13px] leading-snug text-[#3e574c] md:text-sm">{chip.body}</p>
          </article>
        ))}
      </section>
    </div>
  );
}
