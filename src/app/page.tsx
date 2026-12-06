import { CtaBand } from "@/components/cta-band";
import { FeaturedGrid } from "@/components/featured-grid";
import { HomeClose } from "@/components/home-close";
import { HomeTesting } from "@/components/home-testing";
import { HomeWhy } from "@/components/home-why";
import { SectionHeader } from "@/components/section-header";
import { StoreButton } from "@/components/store-button";
import { productImage } from "@/data/catalog";
import { moneyExact } from "@/lib/catalog";
import { freeShippingThreshold, shippingMethods } from "@/lib/commerce";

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
    <div className="bg-white">
      <section className="relative overflow-hidden bg-[linear-gradient(180deg,#e6ebe6_0%,#f0f3f0_42%,#f6f7f5_100%)]">
        <div className="pointer-events-none absolute top-[8%] right-[-8%] h-[90%] w-[70%] bg-[radial-gradient(ellipse_at_center,#d8ded5_0%,rgb(216_222_213/0.35)_42%,transparent_70%)]" aria-hidden="true" />
        <div className="relative mx-auto grid w-full max-w-[1200px] items-center gap-3 px-6 py-6 md:grid-cols-[minmax(320px,0.9fr)_minmax(440px,1.1fr)] md:px-8 md:py-14">
          <div className="max-md:text-center">
            <h1 className="text-[34px] leading-[1.05] font-bold tracking-tight text-balance text-[#14342f] md:text-[4.15rem] md:leading-[0.95]">
              Researched &amp; Verified. Ready to ship.
            </h1>
            <p className="mt-2 text-base leading-relaxed text-balance text-[#3e574c] md:mt-5 md:text-[1.15rem]">Research-grade compounds with a Certificate of Analysis for every product. 99%+ purity guaranteed through third-party 8x testing in US Labs.</p>
            <div className="mt-5 grid gap-3 md:mt-8 md:max-w-sm">
              <StoreButton href="/catalog/">Shop now</StoreButton>
              <StoreButton href="/documents/" variant="outline">View COAs</StoreButton>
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

      <section className="bg-white px-6 py-6" aria-labelledby="best-sellers">
        <div className="mx-auto w-full max-w-[1200px]">
          <SectionHeader id="best-sellers" title="Featured Products" sub="Research compounds, third-party 8x tested" href="/catalog/" linkLabel="See the catalog" />
          <div className="mt-5">
            <FeaturedGrid />
          </div>
        </div>
      </section>

      <HomeWhy />

      <HomeTesting />

      <section className="bg-[#f6f7f5] px-6 py-6" aria-labelledby="trust">
        <div className="mx-auto w-full max-w-[1200px]">
          <SectionHeader title="Tested. Packed. Tracked." sub="What comes with every order." />
          <div className="mt-5 grid gap-3 md:grid-cols-4">
            {chips.map((chip) => (
              <article key={chip.title} className="rounded-2xl border border-[#e3ebe6] bg-white p-4 text-center shadow-[0_8px_24px_rgb(20_52_47/0.06)] md:text-left">
                <span className="mx-auto mb-3 inline-flex size-9 items-center justify-center rounded-[10px] bg-[#e7f3ea] text-[#184a3c] md:mx-0">{chip.icon}</span>
                <h3 className="text-base leading-tight font-bold tracking-[-0.02em]">{chip.title}</h3>
                <p className="mt-1 text-base leading-snug text-[#3e574c] md:text-sm">{chip.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <CtaBand tone="white" title="Ready to pick a vial." sub="The catalog is live and ready to ship." href="/catalog/" label="Shop the catalog" />
      <HomeClose />
    </div>
  );
}
