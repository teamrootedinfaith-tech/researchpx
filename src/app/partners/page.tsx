import type { Metadata } from "next";
import { PartnerCalculator } from "@/components/partner-calculator";
import { PartnerFaq } from "@/components/partner-faq";
import { PartnerStickyCta } from "@/components/partner-sticky-cta";
import Image from "next/image";
import Link from "next/link";
import { CircleDollarSign, CreditCard, Crown, FlaskConical } from "lucide-react";

export const metadata: Metadata = {
  title: "Partner program",
  description: "Create a ResearchPX partner code. Buyers save 10%. You keep the profit on your first 3 referred paid orders, then earn 20% or 25% of the product subtotal.",
};

const cta = "Claim your partner code";

const faqs: [string, string][] = [
  ["How do commissions work?", "Your first 3 referred paid orders pay you the profit on each order, never below $0. From the 4th, you earn 20% of the discounted product subtotal. Shipping is not included. Once 15 different buyers have a counted paid order, later orders earn 25%."],
  ["How do I get paid?", "Cash payouts start at $50 and are sent after the 14-day window following shipment. PayPal, Venmo, Zelle, and ACH are paid manually. Store credit pays double. Refunds and orders you place yourself are reversed."],
  ["How does referral tracking work?", "Share your code or your link. The link’s cookie lasts 60 days. If both are present, the code wins. A referral is a different buyer with a counted paid order."],
  ["What happens at each milestone?", "5 buyers: a free vial. 9 buyers: $100 store credit. 15 buyers: 25% on orders after your first 3. The first 3 orders still pay the profit."],
  ["Do I need a large audience?", "No. One buyer can use your code. The free vial unlocks at 5 buyers."],
  ["How do I get my partner code?", "Sign in, choose 4 to 16 letters or numbers, and submit. The code is active immediately. Your buyers save 10% on the product subtotal. Codes do not stack."],
];

export default function PartnersPage() {
  return (
    <div className="overflow-x-clip bg-white text-[#14342f]">
      <section id="partner-hero" className="bg-[linear-gradient(180deg,#e6ebe6_0%,#f0f3f0_42%,#ffffff_100%)] px-6 pt-10 pb-8">
        <div className="mx-auto grid w-full max-w-[1100px] items-center gap-10 md:grid-cols-[1.05fr_0.95fr]">
          <div>
            <p className="text-sm font-semibold tracking-[0.16em] text-[#184a3c] uppercase">ResearchPX partner program</p>
            <h1 className="mt-4 max-w-[14ch] text-[40px] leading-[0.95] font-bold tracking-tight text-balance text-[#14342f] md:text-6xl">Your network buys. Now make every referral count.</h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#3e574c] md:text-lg">Your audience saves 10%. You keep the profit on their first 3 orders, unlock exclusive partner rewards, and earn up to 25% lifetime commission.</p>
            <ul className="mt-6 flex flex-wrap gap-2">
              {["10% off for your buyers", "Profit on the first 3 orders", "25% after 15 buyers"].map((item) => (
                <li key={item} className="rounded-full border border-[#d5e0da] bg-white px-4 py-2 text-sm font-semibold text-[#14342f]">{item}</li>
              ))}
            </ul>
            <Link href="/partners/apply/" className="mt-8 flex h-14 w-full items-center justify-center rounded-full bg-[#14342f] text-base font-bold text-white transition hover:bg-[#184a3c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14342f] sm:max-w-md">{cta}</Link>
            <p className="mt-3 text-sm text-[#3e574c]">1. Sign in · 2. Choose your code · 3. Share it</p>
          </div>
          <VialFan mid={220} side={170} className="hidden lg:block" />
          <VialFan mid={150} side={120} className="mx-auto hidden md:block lg:hidden" />
        </div>
          <VialFan mid={130} side={105} className="mx-auto mt-6 md:hidden" />
      </section>

      <section id="partner-milestones" className="px-6 py-16">
        <div className="mx-auto w-full max-w-[1100px]">
          <p className="text-sm font-semibold tracking-[0.16em] text-[#184a3c] uppercase">Rewards</p>
          <h2 className="mt-3 max-w-3xl text-4xl font-bold tracking-tight text-balance text-[#14342f] md:text-6xl">Four levels. One path.</h2>
          <div className="relative mt-10">
            <div className="pointer-events-none absolute top-6 right-[12%] left-[12%] hidden h-px overflow-hidden md:block" aria-hidden="true">
              <div className="partner-level-fill-x h-full w-full bg-gradient-to-r from-[#b7e0c8] to-[#438362]" />
            </div>
            <ol className="grid gap-5 md:grid-cols-4 md:items-start md:gap-4">
              <Milestone level="1" figure="Keep the profit" detail="First 3 orders" icon="profit" />
              <Milestone level="2" figure="Free vial" detail="5 referrals" icon="vial" />
              <Milestone level="3" figure="$100 credit" detail="9 referrals" icon="credit" />
              <Milestone level="4" figure="25% lifetime commission" detail="15+ referrals" icon="crown" featured />
            </ol>
          </div>
          <details className="relative z-0 mt-12 rounded-2xl border border-[#e3ebe6] bg-[#f6f7f5] px-5 py-2">
            <summary className="flex min-h-11 cursor-pointer items-center text-base font-semibold text-[#14342f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14342f]">How the rewards work</summary>
            <ul className="grid gap-2 pb-4 text-sm leading-relaxed text-[#3e574c]">
              <li>A referral is a different buyer with a counted paid order. Not yours, and not refunded.</li>
              <li>The first 3 referred orders pay you the profit.</li>
              <li>Order 4 onward earns 20% of the discounted product subtotal.</li>
              <li>At 15 buyers that becomes 25%, and it stays on future orders.</li>
              <li>The free vial unlocks at 5 buyers. The $100 credit unlocks at 9.</li>
              <li>Cash payouts start at $50, sent after the 14-day window following shipment.</li>
            </ul>
          </details>
        </div>
      </section>

      <CodeCta />

      <section id="partner-why" className="bg-[#f6f7f5] px-6 py-12">
        <div className="mx-auto w-full max-w-[760px] text-center">
          <h2 className="text-3xl font-bold tracking-tight text-balance text-[#14342f] md:text-4xl">Don&apos;t leave your referrals on the table.</h2>
          <p className="mt-4 text-base leading-relaxed text-[#3e574c] md:text-lg">If you&apos;re already connected to people who purchase research products, there&apos;s an opportunity to earn rewards when you refer them to ResearchPX.</p>
        </div>
      </section>

      <section id="partner-calculator" className="px-6 py-16">
        <div className="mx-auto w-full max-w-[900px]">
          <PartnerCalculator />
        </div>
      </section>

      <CodeCta />

      <section aria-label="Why buyers trust the catalog" className="px-6 pb-4">
        <ul className="mx-auto grid w-full max-w-[1100px] gap-3 md:grid-cols-3">
          {[
            "Certificates of analysis are posted for the lot.",
            "Vial labels print 99% Purity.",
            "Orders ship in one business day. Coldpack Fedex 2 Day Shipping.",
          ].map((item) => (
            <li key={item} className="rounded-2xl border border-[#e3ebe6] bg-white px-4 py-4 text-sm leading-relaxed text-[#3e574c] shadow-[0_10px_28px_rgb(20_52_47/0.05)]">{item}</li>
          ))}
        </ul>
      </section>

      <section id="partner-steps" className="px-6 py-16">
        <div className="mx-auto w-full max-w-[1100px]">
          <h2 className="text-4xl font-bold tracking-tight text-[#14342f]">How it works</h2>
          <ol className="mt-6 grid gap-4 md:grid-cols-3">
            {[
              ["1", "Create the code", "Sign in and choose 4 to 16 letters or numbers. The code is active when you submit it."],
              ["2", "Share it", "Send the code or the link. The link’s cookie lasts 60 days. Say that you are a partner. Research use only."],
              ["3", "Get attributed", "A paid order on your code or cookie can earn a commission. If both are present, the code wins."],
            ].map(([step, title, body]) => (
              <li key={step} className="rounded-3xl border border-[#e3ebe6] bg-white p-6 shadow-[0_10px_28px_rgb(20_52_47/0.05)]">
                <span className="flex size-11 items-center justify-center rounded-full bg-[#14342f] text-base font-bold text-white">{step}</span>
                <h3 className="mt-4 text-2xl font-bold text-[#14342f]">{title}</h3>
                <p className="mt-2 text-base leading-relaxed text-[#3e574c]">{body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="partner-faq" className="px-6 py-16">
        <div className="mx-auto w-full max-w-[800px]">
          <h2 className="text-4xl font-bold tracking-tight text-[#14342f]">Questions</h2>
          <div className="mt-6">
            <PartnerFaq items={faqs} />
          </div>
        </div>
      </section>

      <section id="partner-final" className="px-6 pt-8 pb-28">
        <div className="mx-auto w-full max-w-[800px] text-center">
          <h2 className="text-4xl font-bold tracking-tight text-balance text-[#14342f] md:text-6xl">The buyers you already talk to can use your code.</h2>
          <p className="mt-4 text-base leading-relaxed text-[#3e574c]">Sign in. Choose the code. It is active immediately.</p>
          <Link href="/partners/apply/" className="mx-auto mt-8 flex h-14 w-full items-center justify-center rounded-full bg-[#14342f] text-base font-bold text-white transition hover:bg-[#184a3c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14342f] sm:max-w-sm">{cta}</Link>
        </div>
      </section>
      <PartnerStickyCta />
    </div>
  );
}

function CodeCta() {
  return (
    <section className="px-6 py-4">
      <div className="mx-auto flex w-full max-w-[1100px] flex-col items-start gap-4 rounded-3xl bg-[#e7f3ea] px-6 py-8 text-[#14342f] md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-2xl font-bold tracking-tight md:text-3xl">Your code is active when you submit it.</p>
          <p className="mt-2 text-sm leading-relaxed text-[#3e574c]">1. Sign in · 2. Choose your code · 3. Share it</p>
        </div>
        <Link href="/partners/apply/" className="flex h-14 w-full items-center justify-center rounded-full bg-[#14342f] px-8 text-base font-bold text-white transition hover:bg-[#184a3c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14342f] md:w-auto">{cta}</Link>
      </div>
    </section>
  );
}

function Milestone({ level, figure, detail, icon, featured = false }: { level: string; figure: string; detail: string; icon: "profit" | "vial" | "credit" | "crown"; featured?: boolean }) {
  return (
    <li className="relative flex items-stretch gap-4 md:flex-col md:items-center md:text-center">
      {level !== "4" ? (
        <span className="absolute top-12 left-6 h-[calc(100%-1.75rem)] w-px overflow-hidden md:hidden" aria-hidden="true">
          <span className="partner-level-fill-y block h-full w-full bg-[#b7e0c8]" style={{ animationDelay: `${(Number(level) - 1) * 0.18}s` }} />
        </span>
      ) : null}
      <span className={`relative z-10 flex size-12 shrink-0 items-center justify-center rounded-full text-base font-bold ${featured ? "bg-[#14342f] text-white" : "border border-[#d5e0da] bg-white text-[#14342f]"}`}>{level}</span>
      <div className={`min-w-0 flex-1 rounded-3xl border p-5 transition md:w-full md:flex-none ${featured ? "border-[#9dcfb4] bg-[#e7f3ea] shadow-[0_10px_28px_rgb(20_52_47/0.06)]" : "border-[#e3ebe6] bg-white shadow-[0_10px_28px_rgb(20_52_47/0.05)] hover:border-[#b7e0c8]"}`}>
        <LevelIcon name={icon} />
        {featured ? <p className="mt-4 text-xs font-semibold tracking-[0.16em] text-[#184a3c] uppercase">Top tier</p> : null}
        {featured ? (
          <p className="mt-2 font-bold tracking-tight">
            <span className="block text-4xl leading-none">{figure.split(" ")[0]}</span>
            <span className="mt-1 block text-lg leading-tight">{figure.split(" ").slice(1).join(" ")}</span>
          </p>
        ) : (
          <p className="mt-4 text-3xl leading-none font-bold tracking-tight text-balance text-[#14342f]">{figure}</p>
        )}
        <p className="mt-3 text-sm font-semibold text-[#184a3c]">{detail}</p>
      </div>
    </li>
  );
}

function LevelIcon({ name }: { name: "profit" | "vial" | "credit" | "crown" }) {
  const className = "size-7 text-[#184a3c]";
  if (name === "profit") return <CircleDollarSign className={className} aria-hidden="true" />;
  if (name === "vial") return <FlaskConical className={className} aria-hidden="true" />;
  if (name === "credit") return <CreditCard className={className} aria-hidden="true" />;
  return <Crown className={className} aria-hidden="true" />;
}

function VialFan({ mid, side, className = "" }: { mid: number; side: number; className?: string }) {
  const midW = Math.round((mid * 371) / 911);
  const sideW = Math.round((side * 371) / 911);
  const overlap = Math.round(sideW * 0.25);
  const width = sideW * 2 + midW - overlap * 2;
  return (
    <div className={`partner-fan relative ${className}`} style={{ height: mid + 20, width: width + 48 }} aria-hidden="true">
      <div className="partner-fan-shadow" style={{ width: width + 24 }} />
      <div className="relative mx-auto h-full" style={{ width, height: mid }}>
        <div className="partner-fan-bottle absolute bottom-0 left-0 z-0 origin-bottom -rotate-[8deg]" style={{ height: side, width: sideW }}>
          <Image src="/images/partners/vial-px1.webp" alt="" width={371} height={911} priority loading="eager" className="h-full w-full object-contain" />
        </div>
        <div className="partner-fan-bottle absolute right-0 bottom-0 z-0 origin-bottom rotate-[8deg]" style={{ height: side, width: sideW }}>
          <Image src="/images/partners/vial-px2.webp" alt="" width={371} height={911} priority loading="eager" className="h-full w-full object-contain" />
        </div>
        <div className="partner-fan-bottle absolute bottom-0 left-1/2 z-10 -translate-x-1/2" style={{ height: mid, width: midW }}>
          <Image src="/images/partners/vial-px3.webp" alt="" width={371} height={911} priority loading="eager" className="h-full w-full object-contain" />
        </div>
      </div>
    </div>
  );
}
