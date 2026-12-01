import type { Metadata } from "next";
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
    <div className="mx-auto w-full max-w-[800px] px-4 py-10 md:px-10">
      <p className="font-mono text-xs tracking-[0.16em] text-[#1b4a38]">TERMS</p>
      <h1 className="mt-2 text-4xl sm:text-5xl">Terms & Conditions</h1>
      <div className="mt-6 grid gap-4 text-lg leading-relaxed text-[#3e574c]">
        <p>By entering the site you confirm you are 21 or older.</p>
        <p>
          Products are for lawful laboratory research use only. They are not for human or veterinary use, diagnosis,
          treatment, or personal consumption.
        </p>
        <p>No dosing, preparation, or administration guidance is provided. No reviews are published.</p>
        <p>One-time orders can check out as a guest after the 21+ and research-use attestation. Subscriptions require a verified account. Payment is chosen at checkout.</p>
        <p>
          Free Coldpack Fedex 2 Day Shipping applies on orders of {moneyExact(freeShippingThreshold)} or more. Founder members receive Free Coldpack Fedex 2 Day Shipping on every order. Other shipping charges are the amounts shown at checkout. See the{" "}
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
    </div>
  );
}
