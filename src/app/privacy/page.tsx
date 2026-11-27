import type { Metadata } from "next";
import Link from "next/link";
import { moneyExact } from "@/lib/catalog";
import { freeShippingThreshold } from "@/lib/commerce";

export const metadata: Metadata = {
  title: "Privacy",
  description: "How ResearchPX handles order details, optional accounts, email notes, and the age-gate record.",
  alternates: { canonical: "/privacy/" },
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto w-full max-w-[800px] px-5 py-10 md:px-10">
      <p className="font-mono text-xs tracking-[0.16em] text-[#48745e]">PRIVACY</p>
      <h1 className="mt-2 text-5xl font-[750] tracking-[-0.05em]">Privacy Policy</h1>
      <div className="mt-6 grid gap-4 text-lg leading-relaxed text-[#3e574c]">
        <p>
          ResearchPX is a laboratory-research catalog. Materials are for research use only, not for human or veterinary use. You must be 21 or older to enter and to order.
        </p>
        <p>
          Checkout collects the contact and shipping details you type: name, email, phone if you add one, organization, and address. That information is used to place the order and to show it on the account when you are signed in. Guest checkout stores the order with those details and does not require an account. The shipping amount stored on the order is the checkout charge: standard tracked or Express 2-Day Shipping. Free Express 2-Day Shipping applies on orders of {moneyExact(freeShippingThreshold)} or more, and on every Founder order. See the{" "}
          <Link href="/shipping/" className="underline underline-offset-4">
            shipping page
          </Link>
          .
        </p>
        <p>
          An optional account stores an email or phone number and a password hash or a sign-in code so you can see your orders. Signing in is not required to buy.
        </p>
        <p>
          The restock form stores the email you submit so we can note restocks and newly posted certificates. No send schedule is promised.
        </p>
        <p>
          The entry gate stores a timestamp in your browser (local storage and a cookie) so the 21+ and research-use confirmation is not shown again for 30 days. It does not store your name.
        </p>
        <p>
          ResearchPX does not sell personal information. Card payments, when enabled, are handled by the card processor. Bank and crypto orders stay pending until the laboratory confirms them.
        </p>
        <p>
          Questions about this policy go through the help form. Related pages:{" "}
          <Link href="/terms/" className="underline underline-offset-4">Terms</Link>
          {" and "}
          <Link href="/research-policy/" className="underline underline-offset-4">Research Use Only Policy</Link>.
        </p>
      </div>
    </div>
  );
}
