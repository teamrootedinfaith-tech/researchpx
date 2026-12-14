import type { Metadata } from "next";
import { SectionHeader } from "@/components/section-header";
import Link from "next/link";
import { moneyExact } from "@/lib/catalog";
import { freeShippingThreshold } from "@/lib/commerce";

export const metadata: Metadata = {
  title: "Terms and conditions",
  description: "ResearchPX terms. Research use only. Not for human or veterinary use. Visitors confirm they are 21 or older.",
  alternates: { canonical: "/terms/" },
};

export default function TermsPage() {
  return (
    <div>
      <section className="bg-[#f6f7f5] px-6 py-6">
        <div className="mx-auto w-full max-w-[800px]">
          <SectionHeader as="h1" eyebrow="Terms" title="Terms & Conditions" />
        </div>
      </section>
      <div className="mx-auto w-full max-w-[800px] bg-white px-6 py-6 text-left">
      <div className="grid gap-4 text-base leading-relaxed text-[#3e574c]">
        <p>By entering the site you confirm you are 21 or older.</p>
        <p>
          Products are for lawful laboratory research use only. They are not for human or veterinary use, diagnosis,
          treatment, or personal consumption.
        </p>
        <p>No dosing, preparation, or administration guidance is provided. No reviews are published.</p>
        <p>One-time orders can check out as a guest after the 21+ and research-use attestation. Subscriptions require a verified account. Payment is chosen at checkout.</p>
        <p>
          Free 2–3 Day Priority Shipping applies on orders of {moneyExact(freeShippingThreshold)} or more. Founder members receive free 2–3 Day Priority Shipping on every order. Overnight Shipping and any other charge are the amounts shown at checkout. See the{" "}
          <Link href="/shipping/" className="underline underline-offset-4">
            shipping page
          </Link>
          .
        </p>
        <p>
          The{" "}
          <Link href="/research-policy/" className="underline underline-offset-4">
            Research Use Only Policy
          </Link>{" "}
          is part of these terms.
        </p>
      </div>
      <p className="mt-8 text-center">
        <Link href="/help/" className="inline-flex min-h-11 items-center text-base underline underline-offset-4">Help</Link>
      </p>
    </div>
    </div>
  );
}
