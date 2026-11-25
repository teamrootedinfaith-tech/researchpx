import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Shipping and returns",
  description:
    "ResearchPX shipping status, carrier tracking, and the process for a damaged or incorrect item. Rates and return terms are not published yet.",
  alternates: { canonical: "/shipping/" },
};

const placeholders = [
  ["Ship-from location", "Not published"],
  ["Handling time", "Not published"],
  ["Delivery estimate", "Not published"],
  ["Shipping rates", "Provisional only: tracked ground $9.95, expedited $24.95. The owner has not confirmed these."],
  ["Free-shipping threshold", "Provisional at $250 of merchandise. The owner has not confirmed this."],
  ["Temperature control", "Not published. Do not assume cold-chain or ambient."],
  ["Countries served", "Not published"],
  ["Return window", "Not published"],
  ["Opened-vial returns", "Not published. The owner must set this before launch."],
  ["Refund method", "Not published. Card refunds will follow Stripe once it is live. Manual bank and crypto payments are confirmed by the laboratory."],
];

export default function ShippingPage() {
  return (
    <div className="mx-auto w-full max-w-[900px] px-5 py-10 md:px-10">
      <p className="font-mono text-xs tracking-[0.16em] text-[#1b4a38]">FULFILLMENT</p>
      <h1 className="mt-2 text-5xl">Shipping and returns</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-[#3e574c]">
        You can build a bag today. ResearchPX is not shipping paid orders yet, and final rates are not on this page.
      </p>

      <section className="mt-10">
        <h2 className="text-3xl">What is already defined</h2>
        <ul className="mt-4 grid gap-3">
          <li className="rounded-xl border bg-white p-4">
            When a tracking number exists, use the carrier named on the shipping confirmation:{" "}
            <a className="underline underline-offset-4" href="https://www.ups.com/track" target="_blank" rel="noopener noreferrer">
              UPS
            </a>
            ,{" "}
            <a
              className="underline underline-offset-4"
              href="https://tools.usps.com/go/TrackConfirmAction_input"
              target="_blank"
              rel="noopener noreferrer"
            >
              USPS
            </a>
            , or{" "}
            <a
              className="underline underline-offset-4"
              href="https://www.fedex.com/en-us/tracking.html"
              target="_blank"
              rel="noopener noreferrer"
            >
              FedEx
            </a>
            .
          </li>
          <li className="rounded-xl border bg-white p-4">
            If tracking is missing, or a parcel shows delivered and cannot be found, include the order number and the
            last carrier update in a delivery inquiry.
          </li>
          <li className="rounded-xl border bg-white p-4">
            If an item arrives damaged or incorrect, keep the packaging. Photograph the shipping box, vial label, and
            affected item. Record the order number, product, and quantity. Keep street addresses out of photos shared
            publicly.
          </li>
        </ul>
        <Link href="/help/#inquiry" className="mt-4 inline-block underline underline-offset-4">
          Prepare a delivery or item inquiry
        </Link>
      </section>

      <section className="mt-12">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-3xl">Owner must confirm before launch</h2>
          <span className="rounded-full border border-dashed px-2 py-0.5 font-mono text-[0.68rem] tracking-wide text-[#1b4a38] uppercase">
            Placeholder
          </span>
        </div>
        <p className="mt-3 text-[#3e574c]">
          These rows are blank on purpose. They are not store policy until the owner replaces them with confirmed terms.
        </p>
        <dl className="mt-4 overflow-hidden rounded-xl border bg-white">
          {placeholders.map(([label, value]) => (
            <div key={label} className="grid gap-1 border-b px-4 py-3 last:border-b-0 sm:grid-cols-[16rem_1fr]">
              <dt className="font-medium">{label}</dt>
              <dd className="text-[#3e574c]">{value}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
