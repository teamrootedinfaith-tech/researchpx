import type { Metadata } from "next";
import { CtaBand } from "@/components/cta-band";
import { SectionHeader } from "@/components/section-header";
import { freeShippingThreshold, shippingMethods } from "@/lib/commerce";
import { moneyExact } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Shipping",
  description: "2–3 Day Priority Shipping is $9.99, and free on orders $200+ and on every Founder order. Overnight Shipping is $29.99.",
  alternates: { canonical: "/shipping/" },
};

export default function ShippingPage() {
  return (
    <div>
      <section className="bg-[#f6f7f5] px-6 py-6">
        <div className="mx-auto w-full max-w-[900px]">
          <SectionHeader as="h1" eyebrow="Shipping" title="Ships within 24 hours." sub="2–3 Day Priority Shipping or Overnight Shipping." />
          <p className="mt-2 text-base text-[#3e574c] max-md:text-center">Priority is free on orders {moneyExact(freeShippingThreshold)}+ and on every Founder order.</p>
        </div>
      </section>
      <section className="bg-white px-6 py-6">
        <div className="mx-auto grid w-full max-w-[900px] gap-3">
          {shippingMethods.map((item) => (
            <article key={item.id} className="rounded-2xl border bg-white p-5">
              <h2 className="text-2xl font-bold tracking-tight max-md:text-center">{item.label}</h2>
              <p className="mt-2 text-left text-[#3e574c]">
                {item.freeEligible
                  ? `${moneyExact(item.price)} under ${moneyExact(freeShippingThreshold)}. Free on orders ${moneyExact(freeShippingThreshold)}+ and on every Founder order. ${item.detail}`
                  : `${moneyExact(item.price)}. ${item.detail}`}
              </p>
            </article>
          ))}
        </div>
      </section>
      <section className="bg-[#f6f7f5] px-6 py-6">
        <div className="mx-auto w-full max-w-[900px]">
          <SectionHeader title="After it ships." sub="Tracking, delays, and damaged items." />
          <ul className="mt-5 grid gap-3">
            <li className="rounded-2xl border bg-white p-4 text-left">
              When a tracking number exists, use the carrier named on the shipping confirmation:{" "}
              <a className="inline-flex min-h-11 items-center underline underline-offset-4" href="https://www.ups.com/track" target="_blank" rel="noopener noreferrer">UPS</a>
              {", "}
              <a className="inline-flex min-h-11 items-center underline underline-offset-4" href="https://tools.usps.com/go/TrackConfirmAction_input" target="_blank" rel="noopener noreferrer">USPS</a>
              {", or "}
              <a className="inline-flex min-h-11 items-center underline underline-offset-4" href="https://www.fedex.com/en-us/tracking.html" target="_blank" rel="noopener noreferrer">FedEx</a>.
            </li>
            <li className="rounded-2xl border bg-white p-4 text-left">
              If tracking is missing, or a parcel shows delivered and cannot be found, include the order number and the last carrier update in a delivery inquiry.
            </li>
            <li className="rounded-2xl border bg-white p-4 text-left">
              If an item arrives damaged or incorrect, keep the packaging. Photograph the shipping box, vial label, and affected item. Record the order number, product, and quantity.
            </li>
          </ul>
        </div>
      </section>
      <CtaBand tone="white" title="Need help with a shipment?" sub="Send the order number and the last carrier update." href="/help/" label="Ask about a shipment" />
    </div>
  );
}
