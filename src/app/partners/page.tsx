import type { Metadata } from "next";
import { PartnerCalculator } from "@/components/partner-calculator";
import { ladderProgress, rewardsTeaser } from "@/lib/partners";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Partner program",
  description: "Refer researchers to ResearchPX and earn on paid orders. Research use only.",
};

const steps = [
  ["Apply", "Sign in with the account you already have. Choose a code. Approval is immediate."],
  ["Share", "Send your code or link to people buying research materials. Disclose that you are a partner."],
  ["Earn", "A paid order that uses your code or your 60-day link is attributed to you. The code wins if both are present."],
];

const faqs = [
  ["What does the buyer get?", "10% off the product subtotal with your code. It does not stack with another promo. If more than one discount could apply, the larger one is used."],
  ["What do the first orders pay?", "On your first 3 referred paid orders, you earn that order's profit: the discounted product subtotal, minus product cost, minus recorded shipping cost, minus 3% processing. The result is never below $0. Missing costs stay in pending review."],
  ["What happens after that?", "From the 4th referred order, you earn 20% of the discounted product subtotal. Shipping is not included. After 15 referred customers with a paid order, the rate is 25%."],
  ["When can I be paid?", "A commission can be approved 14 days after the order ships. Cash payouts start at $50 and are paid manually. Store credit pays double. Refunds and self-referrals are reversed."],
  ["What can I say in a post?", "Research use only. No health, medical, dosing, or human-use claims. Say that you are a partner. The Ready to Post tab has copy you can use."],
];

export default function PartnersPage() {
  const marks = [1, 5, 9, 15];
  return (
    <div className="bg-[#f6f7f5] text-[#14342f]">
      <section className="bg-[linear-gradient(180deg,#e6ebe6_0%,#f6f7f5_100%)]">
        <div className="mx-auto grid w-full max-w-[1100px] gap-8 px-5 py-14 md:grid-cols-[1.1fr_0.9fr] md:items-center">
          <div>
            <p className="text-sm font-semibold tracking-wide text-[#4d6558]">Partner program</p>
            <h1 className="mt-3 text-4xl leading-[0.95] font-bold tracking-tight text-balance md:text-6xl">Refer researchers. Earn on every order.</h1>
            <p className="mt-4 max-w-xl text-lg text-[#3e574c]">Share a code with people buying research materials. You earn when they place a paid order. Research use only.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/partners/apply/" className="inline-flex h-12 items-center rounded-full bg-[#14342f] px-6 font-bold text-white">Apply</Link>
              <Link href="/partners/desk/" className="inline-flex h-12 items-center rounded-full px-6 font-bold text-[#14342f] shadow-[inset_0_0_0_1.5px_#14342f]">Partner desk</Link>
            </div>
          </div>
          <ol className="grid gap-3">
            {marks.map((mark) => {
              const ladder = ladderProgress(mark);
              const label = mark < 4 ? "Profit on orders 1–3" : mark < 15 ? "20% of the product subtotal" : "25% for life";
              return (
                <li key={mark} className="rounded-2xl bg-white p-4 shadow-sm">
                  <p className="text-sm text-[#4d6558]">{mark === 1 ? "Start" : `${mark} referred customers`}</p>
                  <p className="font-bold">{label}</p>
                  {mark === 5 ? <p className="text-sm">Free vial, fulfilled by admin.</p> : null}
                  {mark === 9 ? <p className="text-sm">$100 ResearchPX store credit.</p> : null}
                  {ladder.lifetime ? <p className="text-sm">{rewardsTeaser}</p> : null}
                </li>
              );
            })}
          </ol>
        </div>
      </section>
      <section className="mx-auto grid w-full max-w-[1100px] gap-6 px-5 py-10 md:grid-cols-2">
        <PartnerCalculator />
        <div>
          <h2 className="text-2xl font-bold tracking-tight">How it works</h2>
          <ol className="mt-4 grid gap-3">
            {steps.map(([title, body], index) => (
              <li key={title} className="rounded-2xl bg-white p-4 shadow-sm">
                <p className="text-sm font-semibold text-[#4d6558]">Step {index + 1}</p>
                <p className="font-bold">{title}</p>
                <p className="mt-1 text-sm leading-relaxed text-[#3e574c]">{body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section className="mx-auto w-full max-w-[800px] px-5 pb-16">
        <h2 className="text-2xl font-bold tracking-tight">FAQ</h2>
        <div className="mt-4 grid gap-3">
          {faqs.map(([question, answer]) => (
            <details key={question} className="rounded-2xl bg-white p-4 shadow-sm">
              <summary className="cursor-pointer font-semibold">{question}</summary>
              <p className="mt-2 text-sm leading-relaxed text-[#3e574c]">{answer}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
