import { FeaturedGrid } from "@/components/featured-grid";
import { BottleImage } from "@/components/bottle-image";
import Link from "next/link";

const hero = [
  { src: "/images/BPC-157_10mg.webp", name: "BPC-157" },
  { src: "/images/GHK-Cu_50mg.webp", name: "GHK-Cu" },
  { src: "/images/Tirzepatide_30mg.webp", name: "Tirzepatide" },
];

const trust = [
  ["Posted certificates", "Lot, lab, date, and tests on the PDF"],
  ["Independent labs", "Assays from the laboratories that signed them"],
  ["Research use only", "Not for human or veterinary use"],
  ["Encrypted checkout", "Account required before payment"],
];

export default function HomePage() {
  return (
    <>
      <section className="mx-auto grid w-full max-w-[1200px] items-center gap-8 px-4 pt-8 pb-6 sm:px-8 sm:pt-14 lg:grid-cols-[1.1fr_0.9fr] lg:gap-12">
        <div>
          <p className="font-mono text-xs tracking-[0.16em] text-[#1a5c3a]">RESEARCHPX</p>
          <h1 className="mt-3 text-[2.7rem] leading-[0.92] font-semibold tracking-[-0.06em] text-balance sm:text-7xl">
            Research peptides.
            <span className="mt-1 block font-serif font-normal italic">Labeled and priced.</span>
          </h1>
          <p className="mt-4 max-w-md text-lg leading-snug text-[#3e574c]">
            Vial size, pack price, and the certificate on file. Laboratory research only.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href="/catalog/"
              className="inline-flex h-12 items-center rounded-lg bg-[#1b4a38] px-5 text-base font-semibold text-white"
            >
              Shop peptides
            </Link>
            <Link href="/documents/" className="inline-flex h-12 items-center px-2 text-base underline underline-offset-4">
              View certificates
            </Link>
          </div>
        </div>
        <div className="grid grid-cols-3 items-end gap-1 rounded-2xl border bg-white p-3 sm:gap-3 sm:p-6">
          {hero.map((item, index) => (
            <BottleImage
              key={item.src}
              src={item.src}
              alt={`${item.name} vial`}
              sizes="(max-width: 1024px) 30vw, 220px"
              priority={index === 1}
              className="w-full object-contain"
            />
          ))}
        </div>
      </section>

      <ul className="mx-auto grid w-full max-w-[1200px] border-y sm:grid-cols-2 lg:grid-cols-4">
        {trust.map(([title, detail]) => (
          <li key={title} className="border-b px-4 py-4 sm:border-b-0 sm:border-r last:border-0 lg:px-6">
            <p className="font-semibold">{title}</p>
            <p className="mt-1 text-sm leading-snug text-[#3e574c]">{detail}</p>
          </li>
        ))}
      </ul>

      <section className="mx-auto w-full max-w-[1200px] px-4 py-10 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="text-4xl tracking-tight sm:text-5xl">Shop peptides</h2>
          <Link href="/catalog/" className="inline-flex h-11 items-center underline underline-offset-4">
            Full catalog
          </Link>
        </div>
        <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
          {[
            ["All", "/catalog/"],
            ["Compounds", "/catalog/?group=Compounds"],
            ["Blends", "/catalog/?group=Blends"],
            ["Supplies", "/catalog/?group=Supplies"],
          ].map(([label, href]) => (
            <Link
              key={label}
              href={href}
              className="inline-flex h-11 shrink-0 items-center rounded-full border bg-white px-4 text-sm"
            >
              {label}
            </Link>
          ))}
        </div>
        <FeaturedGrid />
      </section>

      <section className="mx-auto grid w-full max-w-[1200px] gap-4 px-4 pb-4 sm:grid-cols-3 sm:px-8">
        {[
          ["Plain prices", "Each size shows a single-vial price. Packs show the lower per-vial price."],
          ["The lot on the PDF", "Match the compound and lot number to the vial in hand."],
          ["An account to order", "Orders and posted certificates stay with the researcher account."],
        ].map(([title, body]) => (
          <article key={title} className="rounded-2xl border bg-white p-5">
            <h2 className="text-2xl tracking-tight">{title}</h2>
            <p className="mt-2 text-sm leading-snug text-[#3e574c]">{body}</p>
          </article>
        ))}
      </section>

      <section className="mx-auto grid w-full max-w-[1200px] gap-8 px-4 py-10 sm:px-8 lg:grid-cols-2">
        <div>
          <h2 className="text-4xl tracking-tight">Certificates</h2>
          <p className="mt-3 max-w-md text-[#3e574c]">
            Posted PDFs name the compound, lot, laboratory, date, and tests. A line on the label is not the certificate.
          </p>
          <Link href="/documents/" className="mt-5 inline-flex h-12 items-center rounded-lg bg-[#1b4a38] px-5 font-semibold text-white">
            Open documents
          </Link>
        </div>
        <div className="grid gap-3">
          <article className="rounded-2xl border p-5">
            <h2 className="text-2xl tracking-tight">Packs</h2>
            <p className="mt-2 text-sm text-[#3e574c]">
              1 vial, 2 vials, 3 vials, or a box of 10. The two-vial price is lower per vial. Three vials and a box of 10
              share a deeper per-vial rate. GHK-Cu 50 mg stays $34, or $64 for two.
            </p>
            <Link href="/products/ghk-cu/" className="mt-3 inline-flex h-11 items-center underline underline-offset-4">
              See GHK-Cu packs
            </Link>
          </article>
          <article className="rounded-2xl border p-5">
            <h2 className="text-2xl tracking-tight">8% off merchandise</h2>
            <p className="mt-2 text-sm text-[#3e574c]">
              Bank transfer and crypto take 8% off merchandise, not shipping. Card checkout uses Stripe when keys are set.
            </p>
          </article>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1200px] px-4 pb-12 sm:px-8">
        <h2 className="text-4xl tracking-tight">Questions</h2>
        <ul className="mt-4 divide-y border-y">
          {[
            ["/help/#packs", "What comes in each pack?"],
            ["/help/#documents", "How do I check a lot report?"],
            ["/help/#delivery", "Where is my shipment?"],
          ].map(([href, label]) => (
            <li key={href}>
              <Link href={href} className="flex min-h-12 items-center justify-between gap-3 py-3 text-lg">
                {label}
                <span aria-hidden="true">→</span>
              </Link>
            </li>
          ))}
        </ul>
        <Link
          href="/catalog/"
          className="mt-8 inline-flex h-12 items-center rounded-lg bg-[#1b4a38] px-5 font-semibold text-white"
        >
          Shop peptides
        </Link>
      </section>
    </>
  );
}
