import type { Metadata } from "next";
import { InquiryForm } from "@/components/inquiry-form";
import { site } from "@/config";
import { moneyExact } from "@/lib/catalog";
import { freeShippingThreshold, shippingMethods } from "@/lib/commerce";
import { membershipPriceSummary } from "@/lib/membership";
import Link from "next/link";

const expressShipping = shippingMethods.find((method) => method.id === "two-day");
const standardShipping = shippingMethods.find((method) => method.id === "ground");

export const metadata: Metadata = {
  title: "Customer care",
  description:
    "ResearchPX help for pack sizes, lot reports, tracking, damaged items, and order inquiries. Laboratory research use only.",
  alternates: { canonical: "/help/" },
};

const faqs = [
  {
    id: "packs",
    question: "What is in a pack?",
    body: (
      <>
        <p>
          Vial size is the amount in each vial. Pack size is the number of vials in the order. For GHK-Cu, one 50 mg
          vial is $34. The $64 two-pack contains two separate 50 mg vials at $32 each. Choose your pack on the product
          page before adding it to your bag.
        </p>
        <Link href="/catalog/" className="underline underline-offset-4">
          View catalog
        </Link>
      </>
    ),
  },
  {
    id: "documents",
    question: "Where is the COA?",
    body: (
      <>
        <p>
          Find the lot or batch number on your vial label. When reviewing a certificate of analysis (COA), match the
          compound name and lot number to the label, then check the issuing laboratory, report date, and tests listed.
        </p>
        <p>
          Posted supplier certificates are on the documents page. Match the compound and lot number on the PDF to the
          vial. To ask about a lot that is not posted, include the product name and lot number if you have them.
        </p>
        <Link href="/documents/" className="underline underline-offset-4">
          Open the documents page
        </Link>
      </>
    ),
  },
  {
    id: "rates",
    question: "What does shipping cost?",
    body: (
      <>
        <p>
          Orders ship in 1 business day. Coldpack Fedex 2 Day Shipping is {moneyExact(standardShipping?.price ?? 0)} under {moneyExact(freeShippingThreshold)}, or {moneyExact(expressShipping?.price ?? 0)} for the other option. Free Coldpack Fedex 2 Day Shipping applies on orders of {moneyExact(freeShippingThreshold)} or more, and checkout selects it. When that option is free, the other option is free as well. Founder members get Free Coldpack Fedex 2 Day Shipping on every order, with no minimum.
        </p>
        <Link href="/shipping/" className="underline underline-offset-4">
          Shipping details
        </Link>
      </>
    ),
  },
  {
    id: "delivery",
    question: "Where is my shipment?",
    body: (
      <>
        <p>
          If you have a tracking number, open the carrier shown on your shipping confirmation and enter the number
          there.
        </p>
        <p className="flex flex-wrap gap-4">
          <a className="underline underline-offset-4" href="https://www.ups.com/track" target="_blank" rel="noopener noreferrer">
            UPS tracking
          </a>
          <a
            className="underline underline-offset-4"
            href="https://tools.usps.com/go/TrackConfirmAction_input"
            target="_blank"
            rel="noopener noreferrer"
          >
            USPS tracking
          </a>
          <a
            className="underline underline-offset-4"
            href="https://www.fedex.com/en-us/tracking.html"
            target="_blank"
            rel="noopener noreferrer"
          >
            FedEx tracking
          </a>
        </p>
        <p>
          If tracking is missing or the package shows delivered and you cannot locate it, include the order number and
          the last carrier update in your inquiry.
        </p>
      </>
    ),
  },
  {
    id: "damaged",
    question: "What if an item arrives damaged or incorrect?",
    body: (
      <p>
        Keep the packaging and photograph the shipping box, vial label, and affected item. Record the order number,
        product, and quantity so the team can identify the shipment. Keep personal address details out of photos shared
        publicly.
      </p>
    ),
  },
  {
    id: "membership",
    question: "What do VIP and Founder cost?",
    body: <p>{membershipPriceSummary()} Member stays free. Annual is not two months free.</p>,
  },
  {
    id: "ordering",
    question: "Can I place an order today?",
    body: (
      <>
        <p>
          Yes. You can place an order today as a guest or with an account. Card and Apple Pay are processed through Stripe. Orders ship in 1 business day. Research use only. Not for human or veterinary use. 21+.
        </p>
        <Link href="/shipping/" className="underline underline-offset-4">
          Shipping details
        </Link>
      </>
    ),
  },
];

export default function HelpPage() {
  return (
    <div className="mx-auto w-full max-w-[1100px] px-5 py-10 md:px-10">
      <div className="grid gap-10 lg:grid-cols-[2fr_3fr]">
        <div>
          <p className="font-mono text-xs tracking-[0.16em] text-[#1b4a38]">HELP</p>
          <h1 className="mt-2 text-5xl">Questions.</h1>
          <p className="mt-4 max-w-md leading-relaxed text-[#3e574c]">
            Packs, COAs, tracking, and orders. Research use only.
          </p>
        </div>
        <div className="divide-y border-y">
          {faqs.map((item) => (
            <details key={item.id} id={item.id} className="group py-2">
              <summary className="cursor-pointer list-none py-3 text-lg font-semibold [&::-webkit-details-marker]:hidden">
                <span className="flex items-center justify-between gap-4">
                  {item.question}
                  <span aria-hidden="true" className="text-muted-foreground group-open:hidden">
                    +
                  </span>
                  <span aria-hidden="true" className="hidden text-muted-foreground group-open:inline">
                    –
                  </span>
                </span>
              </summary>
              <div className="grid gap-3 pb-4 text-[#3e574c]">{item.body}</div>
            </details>
          ))}
        </div>
      </div>

      <section id="inquiry" className="mt-14 grid gap-8 rounded-2xl border bg-white p-5 md:p-10 lg:grid-cols-[2fr_3fr]">
        <div>
          <p className="font-mono text-xs tracking-[0.16em] text-[#1b4a38]">ORDER AND PRODUCT QUESTIONS</p>
          <h2 className="mt-2 text-4xl">Ask</h2>
          <p className="mt-4 max-w-md leading-relaxed">
            Send a question. We reply by email at {site.supportEmail}.
          </p>
        </div>
        <InquiryForm />
      </section>
    </div>
  );
}
