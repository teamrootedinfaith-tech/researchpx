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
      <p className="text-[13px] font-medium tracking-[0.14em] text-[#48745e] max-md:text-center">Privacy</p>
      <h1 className="mt-2 text-[34px] font-bold tracking-tight max-md:text-center md:text-5xl">Privacy Policy</h1>
      <div className="mt-6 grid gap-4 text-lg leading-relaxed text-[#3e574c]">
        <p>
          ResearchPX is a laboratory-research catalog. Materials are for research use only, not for human or veterinary use. You must be 21 or older to enter and to order.
        </p>
        <p>
          Checkout collects the contact and shipping details you type: name, email, phone if you add one, organization, and address. That information is used to place the order and to show it on the account when you are signed in. Guest checkout stores the order with those details and does not require an account. The shipping amount stored on the order is the checkout charge for the method you choose: 2–3 Day Priority Shipping or Overnight Shipping. Free 2–3 Day Priority Shipping applies on orders of {moneyExact(freeShippingThreshold)} or more, and on every Founder order. Overnight Shipping is not included in that free-shipping rule. See the{" "}
          <Link href="/shipping/" className="underline underline-offset-4">
            shipping page
          </Link>
          .
        </p>
        <p>
          An optional account stores an email or phone number and a password hash or a sign-in code so you can see your orders. Signing in is not required to buy.
        </p>
        <p>
          The restock form stores the email you submit so we can note restocks. Certificates of Analysis are available on request. No send schedule is promised.
        </p>
        <p>
          The entry gate stores a timestamp in your browser (local storage and a cookie) so the 21+ and research-use confirmation is not shown again for 30 days. It does not store your name.
        </p>
        <p>
          ResearchPX does not sell personal information. Card payments are handled by Stripe. Bank and crypto orders, when placed, stay pending until they are confirmed.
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
