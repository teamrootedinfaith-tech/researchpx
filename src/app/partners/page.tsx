import type { Metadata } from "next";
import { PartnerCalculator } from "@/components/partner-calculator";
import { PartnerFaq } from "@/components/partner-faq";
import { PartnerStickyCta } from "@/components/partner-sticky-cta";
import { productImage } from "@/data/catalog";
import { rewardsTeaser } from "@/lib/partners";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Partner program",
  description: "Refer researchers to ResearchPX and earn on paid orders. Research use only.",
};

const steps = [
  ["Claim your code", "Sign in with your account, choose a code, and approval is immediate."],
  ["Share it anywhere", "Send your code or link to research buyers and disclose that you are a partner."],
  ["Get paid", "A paid order on your code or 60-day link is attributed to you, and the code wins."],
];

const faqs: [string, string][] = [
  ["What does the buyer get?", "10% off the product subtotal with your code. It does not stack with another promo. If more than one discount could apply, the larger one is used."],
  ["What do the first orders pay?", "On your first 3 referred paid orders, you earn that order's profit: the discounted product subtotal, minus product cost, minus recorded shipping cost, minus 3% processing. The result is never below $0. Missing costs stay in pending review."],
  ["What happens after that?", "From the 4th referred order, you earn 20% of the discounted product subtotal. Shipping is not included. After 15 referred customers with a paid order, the rate is 25%."],
  ["When can I be paid?", "A commission can be approved 14 days after the order ships. Cash payouts start at $50 and are paid manually. Store credit pays double. Refunds and self-referrals are reversed."],
  ["What can I say in a post?", "Research use only. No health, medical, dosing, or human-use claims. Say that you are a partner. The Ready to Post tab has copy you can use."],
];

const ladder = [
  ["Orders 1–3", "You keep the profit"],
  ["5 referrals", "Free vial"],
  ["9 referrals", "$100 credit"],
  ["15+", "25% for life"],
];

export default function PartnersPage() {
  return (
    <div className="overflow-x-clip bg-white text-base text-[#14342f]">
      <section id="partner-hero" className="relative flex min-h-[calc(60dvh+1.5rem+186px)] flex-col justify-center overflow-hidden bg-[linear-gradient(180deg,#e6ebe6_0%,#f6f7f5_100%)] px-6 pt-6 pb-[186px] md:min-h-[60dvh] md:py-6 lg:min-h-[60dvh] lg:py-6">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1] overflow-hidden">
          <div className="partner-fan absolute inset-x-0 bottom-8 md:hidden">
            <div className="partner-fan-shadow" />
            <div className="relative mx-auto h-[130px] w-[117px]">
              <div className="partner-fan-bottle absolute bottom-0 left-0 z-0 h-[105px] w-[43px] origin-bottom -rotate-[8deg]">
                <Image src="/images/partners/vial-px1.webp" alt="" width={371} height={911} priority loading="eager" className="h-full w-full object-contain" />
              </div>
              <div className="partner-fan-bottle absolute right-0 bottom-0 z-0 h-[105px] w-[43px] origin-bottom rotate-[8deg]">
                <Image src="/images/partners/vial-px2.webp" alt="" width={371} height={911} priority loading="eager" className="h-full w-full object-contain" />
              </div>
              <div className="partner-fan-bottle absolute bottom-0 left-1/2 z-10 h-[130px] w-[53px] -translate-x-1/2">
                <Image src="/images/partners/vial-px3.webp" alt="" width={371} height={911} priority loading="eager" className="h-full w-full object-contain" />
              </div>
            </div>
          </div>
          <div className="partner-vial absolute top-[46%] right-6 hidden h-[120px] w-[49px] md:block lg:hidden">
            <Image src="/images/partners/vial-px3.webp" alt="" width={371} height={911} priority loading="eager" className="h-full w-full object-contain" />
          </div>
          <div className="partner-vial partner-vial-late absolute top-[62%] right-20 hidden h-[120px] w-[49px] md:block lg:hidden">
            <Image src="/images/partners/vial-px2.webp" alt="" width={371} height={911} priority loading="eager" className="h-full w-full object-contain" />
          </div>
          <div className="partner-vial partner-vial-later absolute top-[8%] left-[78%] hidden h-[220px] w-[90px] lg:block xl:left-[70%]">
            <Image src="/images/partners/vial-px2.webp" alt="" width={371} height={911} priority loading="eager" className="h-full w-full object-contain" />
          </div>
          <div className="partner-vial absolute top-[58%] left-[62%] hidden h-[170px] w-[69px] lg:block xl:left-[56%]">
            <Image src="/images/partners/vial-px3.webp" alt="" width={371} height={911} priority loading="eager" className="h-full w-full object-contain" />
          </div>
          <div className="partner-vial partner-vial-late absolute top-[54%] left-[80%] hidden h-[155px] w-[63px] lg:block xl:left-[76%]">
            <Image src="/images/partners/vial-px1.webp" alt="" width={371} height={911} priority loading="eager" className="h-full w-full object-contain" />
          </div>
        </div>
        <div className="relative z-10 mx-auto w-full max-w-[720px] max-md:text-center">
          <p className="text-sm font-semibold tracking-wide text-[#4d6558]">ResearchPX Partner Program</p>
          <h1 className="mt-3 text-[34px] leading-[0.98] font-bold tracking-tight text-balance md:text-6xl">Share your code. Get paid on every order.</h1>
          <p className="mt-4 text-base leading-relaxed text-[#3e574c] md:max-w-xl md:text-lg">Your followers save 10%. You keep the profit on their first 3 orders, then earn up to 25% for life.</p>
          <p className="mt-5 inline-flex rounded-full bg-white px-4 py-2 text-base font-bold max-md:mx-auto">Up to 25% for life</p>
          <Link href="/partners/apply/" className="mt-5 flex h-[52px] w-full items-center justify-center rounded-full bg-[#14342f] text-base font-bold text-white md:max-w-sm">
            Become a partner
          </Link>
          <Link href="/partners/desk/" className="mt-3 block text-center text-sm font-semibold underline md:text-left">Partner desk</Link>
        </div>
      </section>

      <section className="bg-white px-6 py-6">
        <div className="mx-auto grid w-full max-w-[1100px] items-center gap-6 md:grid-cols-[1fr_0.9fr]">
          <div className="max-md:text-center">
            <h2 className="text-2xl font-bold tracking-tight">The more you refer, the more you earn.</h2>
            <p className="mt-2 text-base text-[#3e574c]">Every milestone unlocks a bigger reward.</p>
            <ol className="relative mt-5 ml-2 border-l border-[#184a3c]/30 text-left max-md:mx-auto max-md:max-w-[320px]">
              {ladder.map(([when, reward]) => (
                <li key={when} className="relative pb-5 pl-6 last:pb-0">
                  <span className="absolute top-1.5 -left-[7px] size-3 rounded-full bg-[#184a3c]" aria-hidden="true" />
                  <p className="text-base leading-snug">
                    <span className="text-[#4d6558]">{when} · </span>
                    <span className="font-bold">{reward}</span>
                  </p>
                </li>
              ))}
            </ol>
            <p className="mt-4 text-base text-[#3e574c]">From the 4th order on, 20% of the product subtotal.</p>
            <p className="mt-2 text-base font-semibold">{rewardsTeaser}</p>
          </div>
          <img src={productImage("hero-vials.webp")} alt="ResearchPX BPC-157, PX 3-RT, and GHK-Cu vials" width={1060} height={922} className="mx-auto h-auto w-full max-w-[420px]" />
        </div>
      </section>

      <section className="bg-[#f6f7f5] px-6 py-6">
        <div className="mx-auto w-full max-w-[720px]">
          <PartnerCalculator />
        </div>
      </section>

      <section className="bg-white px-6 py-6">
        <div className="mx-auto w-full max-w-[1100px]">
          <h2 className="text-2xl font-bold tracking-tight max-md:text-center">Live in 60 seconds.</h2>
          <ol className="mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 md:grid md:grid-cols-3 md:overflow-visible">
            {steps.map(([title, body], index) => (
              <li key={title} className="w-[78%] shrink-0 snap-start rounded-2xl bg-[#f6f7f5] p-4 max-md:text-center md:w-auto">
                <span className="mx-auto flex size-11 items-center justify-center rounded-full bg-[#14342f] text-base font-bold text-white md:mx-0" aria-hidden="true">{index + 1}</span>
                <p className="mt-3 font-bold">{title}</p>
                <p className="mt-1 text-base leading-relaxed text-[#3e574c]">{body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-[#f6f7f5] px-6 py-6">
        <div className="mx-auto w-full max-w-[800px]">
          <h2 className="text-2xl font-bold tracking-tight max-md:text-center">Questions? We&apos;ve got answers.</h2>
          <div className="mt-4 text-left">
            <PartnerFaq items={faqs} />
          </div>
        </div>
      </section>

      <section className="bg-white px-6 py-6 pb-28 md:pb-10">
        <div className="mx-auto w-full max-w-[720px] max-md:text-center">
          <h2 className="text-2xl font-bold tracking-tight">Your code is waiting.</h2>
          <Link href="/partners/apply/" className="mt-5 flex h-[52px] w-full items-center justify-center rounded-full bg-[#14342f] text-base font-bold text-white md:mx-auto md:max-w-sm">
            Become a partner
          </Link>
        </div>
      </section>
      <PartnerStickyCta />
    </div>
  );
}
