import type { Metadata } from "next";
import Link from "next/link";
import { freeShippingThreshold, shippingMethods } from "@/lib/commerce";
import { moneyExact } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Shipping",
  description: "Free Express 2-Day Shipping on orders $200+. Standard tracked and Express 2-Day Shipping rates below that. Founder members ship Express 2-Day free on every order.",
  alternates: { canonical: "/shipping/" },
};

export default function ShippingPage() {
  const twoDay = shippingMethods.find((method) => method.id === "two-day");
  const ground = shippingMethods.find((method) => method.id === "ground");

  return (
    <div className="mx-auto w-full max-w-[900px] px-5 py-10 md:px-10">
      <p className="font-mono text-xs tracking-[0.16em] text-[#48745e]">SHIPPING</p>
      <h1 className="mt-2 text-5xl font-[750] tracking-[-0.05em]">Shipping</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-[#3e574c]">
        Orders ship in 1 business day. Free Express 2-Day Shipping on orders {moneyExact(freeShippingThreshold)}+. Founder members get Free Express 2-Day Shipping on every order, with no minimum.
      </p>

      <section className="mt-8 grid gap-3">
        <article className="rounded-[9px] border bg-white p-5">
          <h2 className="text-2xl font-[750] tracking-[-0.04em]">{twoDay?.label}</h2>
          <p className="mt-2 text-[#3e574c]">
            {twoDay ? moneyExact(twoDay.price) : ""} under {moneyExact(freeShippingThreshold)}. Free on orders {moneyExact(freeShippingThreshold)}+ and on every Founder order. Checkout selects this option when it is free. {twoDay?.detail}
          </p>
        </article>
        <article className="rounded-[9px] border bg-white p-5">
          <h2 className="text-2xl font-[750] tracking-[-0.04em]">{ground?.label}</h2>
          <p className="mt-2 text-[#3e574c]">
            {ground ? moneyExact(ground.price) : ""} under {moneyExact(freeShippingThreshold)}. Also free whenever Express 2-Day Shipping is free, so slower shipping is not charged. {ground?.detail}
          </p>
        </article>
      </section>

      <section className="mt-10">
        <h2 className="text-3xl font-[750] tracking-[-0.04em]">After it ships</h2>
        <ul className="mt-4 grid gap-3">
          <li className="rounded-xl border bg-white p-4">
            When a tracking number exists, use the carrier named on the shipping confirmation:{" "}
            <a className="underline underline-offset-4" href="https://www.ups.com/track" target="_blank" rel="noopener noreferrer">UPS</a>
            {", "}
            <a className="underline underline-offset-4" href="https://tools.usps.com/go/TrackConfirmAction_input" target="_blank" rel="noopener noreferrer">USPS</a>
            {", or "}
            <a className="underline underline-offset-4" href="https://www.fedex.com/en-us/tracking.html" target="_blank" rel="noopener noreferrer">FedEx</a>.
          </li>
          <li className="rounded-xl border bg-white p-4">
            If tracking is missing, or a parcel shows delivered and cannot be found, include the order number and the last carrier update in a delivery inquiry.
          </li>
          <li className="rounded-xl border bg-white p-4">
            If an item arrives damaged or incorrect, keep the packaging. Photograph the shipping box, vial label, and affected item. Record the order number, product, and quantity.
          </li>
        </ul>
        <Link href="/help/#inquiry" className="mt-4 inline-block underline underline-offset-4">
          Prepare a delivery or item inquiry
        </Link>
      </section>
    </div>
  );
}
