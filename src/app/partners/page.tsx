import type { Metadata } from "next";
import { PartnerCalculator } from "@/components/partner-calculator";
import { PartnerFaq } from "@/components/partner-faq";
import { PartnerStickyCta } from "@/components/partner-sticky-cta";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Partner program",
  description: "Create a ResearchPX partner code. Buyers save 10%. You keep the profit on your first 3 referred paid orders, then earn 20% or 25% of the product subtotal.",
};

const cta = "Become a ResearchPX partner";

const faqs: [string, string][] = [
  ["How do commissions work?", "Your first 3 referred paid orders pay the profit on each order: the discounted product subtotal, minus product cost, minus shipping cost, minus 3% processing. That result is never below $0. If a product cost or the shipping cost is not recorded yet, the profit stays in review and is not payable. From the 4th referred paid order, you earn a percent of the discounted product subtotal. Shipping is not included. The percent is 20% until 15 different buyers have a counted paid order. From the order that reaches that 15th buyer, later orders earn 25%."],
  ["How do I get paid?", "A commission can be approved 14 days after the order ships. It cannot be approved while it is still in review waiting on recorded costs. Cash payouts start at $50 and are paid manually. You can choose PayPal, Venmo, Zelle, ACH, or store credit. Store credit pays double the commission. Nothing is sent automatically. Refunds and self-referrals are reversed."],
  ["How does referral tracking work?", "Share your code, or share your link. The link stores a cookie for 60 days. If a checkout has both your code and a partner cookie, the code is the one that counts. A milestone referral is one buyer email with a paid order that is not your own and was not refunded or cancelled. The first-3 profit rule counts paid orders, not buyer emails. One buyer’s three orders can be the three profit orders."],
  ["What happens at each milestone?", "At 5 different buyers, you earn a free vial, fulfilled by the team. At 9, you earn $100 in ResearchPX store credit. At 15, orders after your first 3 earn 25% of the discounted product subtotal instead of 20%. The first 3 orders still pay profit, even after you pass 15 buyers."],
  ["Do I need a large audience?", "No. A code works for one buyer or for many. The free-vial milestone is 5 different buyers with a counted paid order."],
  ["How do I get my partner code?", "Sign in, choose a code of 4 to 16 letters or numbers, and submit. The code is active immediately. There is no separate review step. LAB10 and 2027 cannot be used. Your code takes 10% off the product subtotal and does not stack with another code. If more than one discount could apply, the larger one is used."],
];

export default function PartnersPage() {
  return (
    <div className="bg-[#101412] text-[#f4f6f4]">
      <section id="partner-hero" className="px-6 pt-10 pb-8">
        <div className="mx-auto grid w-full max-w-[1100px] items-center gap-10 md:grid-cols-[1.05fr_0.95fr]">
          <div>
            <p className="text-sm font-semibold tracking-[0.16em] text-[#d5ddd8] uppercase">ResearchPX partner program</p>
            <h1 className="mt-4 max-w-[16ch] text-[40px] leading-[0.95] font-bold tracking-tight text-balance md:text-6xl">Stop sending buyers to ResearchPX without getting paid.</h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#d5ddd8] md:text-lg">Turn your audience, network, and connections into a revenue opportunity. Keep the profit on your first 3 referred paid orders, then earn 20% of the product subtotal, or 25% after 15 different buyers.</p>
            <ul className="mt-6 grid gap-2 sm:grid-cols-2">
              {["Buyers save 10% with your code", "Your code is active immediately", "Free vial at 5 buyers", "$100 credit at 9 buyers"].map((item) => (
                <li key={item} className="rounded-full border border-white/15 px-4 py-2 text-sm font-semibold">{item}</li>
              ))}
            </ul>
            <Link href="/partners/apply/" className="mt-8 flex h-14 w-full items-center justify-center rounded-full bg-[#f4f6f4] text-base font-bold text-[#101412] transition hover:bg-white sm:max-w-sm">{cta}</Link>
            <p className="mt-3 text-sm text-[#d5ddd8]">Sign in, choose a code, and it is active immediately. Research use only.</p>
          </div>
          <VialFan mid={220} side={170} className="hidden lg:block" />
          <VialFan mid={150} side={120} className="mx-auto hidden md:block lg:hidden" />
        </div>
          <VialFan mid={130} side={105} className="mx-auto mt-6 md:hidden" />
      </section>

      <section id="partner-benefits" className="px-6 py-14">
        <div className="mx-auto grid w-full max-w-[1100px] gap-4 md:grid-cols-3">
          {[
            ["The buyer discount", "Your code takes 10% off the product subtotal. It does not stack. If another code is worth more, that larger discount is the one used."],
            ["The first 3 orders", "You keep the profit: discounted product subtotal, minus product cost, minus shipping cost, minus 3% processing, never below $0."],
            ["After that", "Order 4 onward pays 20% of the discounted product subtotal. At 15 different buyers, that rate becomes 25%. Shipping is not included."],
          ].map(([title, body]) => (
            <article key={title} className="rounded-3xl border border-white/10 bg-[#181c1a] p-6">
              <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
              <p className="mt-3 text-base leading-relaxed text-[#d5ddd8]">{body}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="partner-signup" className="px-6 py-6">
        <div className="mx-auto flex w-full max-w-[1100px] flex-col items-start gap-4 rounded-3xl bg-[#f4f6f4] px-6 py-8 text-[#101412] md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Your code can be live today.</h2>
            <p className="mt-2 max-w-xl text-base leading-relaxed text-[#24302c]">Sign in with your account and choose the code. There is no separate approval queue.</p>
          </div>
          <Link href="/partners/apply/" className="flex h-14 w-full items-center justify-center rounded-full bg-[#101412] px-8 text-base font-bold text-[#f4f6f4] md:w-auto">{cta}</Link>
        </div>
      </section>

      <section id="partner-milestones" className="px-6 py-16">
        <div className="mx-auto w-full max-w-[1100px]">
          <p className="text-sm font-semibold tracking-[0.16em] text-[#d5ddd8] uppercase">Milestones</p>
          <h2 className="mt-3 max-w-3xl text-4xl font-bold tracking-tight text-balance md:text-5xl">Four rewards. The values are the ones in the program.</h2>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-[#d5ddd8]">A referral, for these milestones, is one buyer email with a paid order that is not yours and was not refunded or cancelled. The first-3 rule counts paid orders. One person’s three orders can use up the profit orders while counting as one referral.</p>
          <ol className="mt-8 grid gap-4">
            <Milestone step="01" title="First 3 referred paid orders" reward="You keep the profit" body="Discounted product subtotal, minus product cost, minus shipping cost, minus 3% processing. Never below $0. If either cost is not recorded yet, that order stays in review." />
            <Milestone step="02" title="5 referrals" reward="Free vial" body="Earned at 5 different buyers. The vial is fulfilled by the team. It is not an automatic shipment." />
            <Milestone step="03" title="9 referrals" reward="$100 credit" body="$100 in ResearchPX store credit, earned at 9 different buyers." />
            <Milestone step="04" title="15+ referrals" reward="25% for life" featured body="Orders after your first 3 earn 25% of the discounted product subtotal instead of 20%. Shipping is not included. The first 3 orders still pay profit." />
          </ol>
        </div>
      </section>

      <section id="partner-why" className="bg-[#070808] px-6 py-16">
        <div className="mx-auto w-full max-w-[900px]">
          <h2 className="text-4xl font-bold tracking-tight text-balance md:text-5xl">The best time to become a ResearchPX partner is before everyone else does.</h2>
          <p className="mt-5 text-lg leading-relaxed text-[#d5ddd8]">ResearchPX is building its partner network. Get established, start building your referral network, and work toward unlocking the highest reward tier.</p>
          <p className="mt-4 text-base leading-relaxed text-[#d5ddd8]">There is no founding rate, no reserved spot, and no deadline. People who start sooner simply start their buyer count sooner. The 25% rate is already the rate in the program. It is not a temporary bonus.</p>
          <Link href="/partners/apply/" className="mt-8 flex h-14 w-full items-center justify-center rounded-full bg-[#f4f6f4] text-base font-bold text-[#101412] sm:w-auto sm:px-8">{cta}</Link>
        </div>
      </section>

      <section id="partner-calculator" className="px-6 py-16">
        <div className="mx-auto w-full max-w-[900px]">
          <PartnerCalculator />
        </div>
      </section>

      <section id="partner-trust" className="px-6 py-16">
        <div className="mx-auto grid w-full max-w-[1100px] gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <p className="text-sm font-semibold tracking-[0.16em] text-[#d5ddd8] uppercase">Why a buyer can trust the catalog</p>
            <h2 className="mt-3 text-4xl font-bold tracking-tight">Be early. The proof is already on the product.</h2>
            <ul className="mt-6 grid gap-4 text-base leading-relaxed text-[#d5ddd8]">
              <li>Posted certificates name the compound, the lot, and the laboratory. The purity figure that counts is the one printed on that certificate.</li>
              <li>Catalog vial photos print “99% Purity” on the label. That line is the label, not a separate guarantee.</li>
              <li>Orders ship in one business day by tracked Coldpack FedEx 2-Day. Free on orders $200+.</li>
            </ul>
            <p className="mt-4 text-sm text-[#d5ddd8]">No partner count and no earnings story is published here, because none is on file.</p>
          </div>
          <aside className="rounded-3xl border border-white/10 bg-[#181c1a] p-6">
            <p className="text-xs font-semibold tracking-[0.14em] text-[#d5ddd8] uppercase">Example of the partner desk</p>
            <p className="mt-2 text-sm text-[#d5ddd8]">Not a live account. No balance is shown.</p>
            <p className="mt-6 text-sm text-[#d5ddd8]">Your code</p>
            <p className="mt-1 font-mono text-3xl font-bold tracking-tight">YOUR CODE</p>
            <div className="mt-5 grid grid-cols-2 gap-2">
              <span className="flex h-12 items-center justify-center rounded-full bg-[#f4f6f4] text-sm font-bold text-[#101412]">Copy link</span>
              <span className="flex h-12 items-center justify-center rounded-full border border-white/20 text-sm font-bold">Share</span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[#d5ddd8]">After you create a code, the real desk shows that code, your link, and the status of each commission.</p>
          </aside>
        </div>
      </section>

      <section id="partner-steps" className="px-6 py-16">
        <div className="mx-auto w-full max-w-[1100px]">
          <h2 className="text-4xl font-bold tracking-tight">How it works</h2>
          <ol className="mt-6 grid gap-4 md:grid-cols-3">
            {[
              ["1", "Create the code", "Sign in and choose 4 to 16 letters or numbers. The code is active when you submit it."],
              ["2", "Share it", "Send the code or the link. The link’s cookie lasts 60 days. Say that you are a partner. Research use only."],
              ["3", "Get attributed", "A paid order on your code or cookie can earn a commission. If both are present, the code wins."],
            ].map(([step, title, body]) => (
              <li key={step} className="rounded-3xl border border-white/10 p-6">
                <span className="flex size-11 items-center justify-center rounded-full bg-[#f4f6f4] text-base font-bold text-[#101412]">{step}</span>
                <h3 className="mt-4 text-2xl font-bold">{title}</h3>
                <p className="mt-2 text-base leading-relaxed text-[#d5ddd8]">{body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="partner-faq" className="px-6 py-16">
        <div className="mx-auto w-full max-w-[800px]">
          <h2 className="text-4xl font-bold tracking-tight">Questions</h2>
          <div className="mt-6">
            <PartnerFaq items={faqs} />
          </div>
        </div>
      </section>

      <section id="partner-final" className="px-6 pt-8 pb-28">
        <div className="mx-auto w-full max-w-[800px] text-center">
          <h2 className="text-4xl font-bold tracking-tight text-balance md:text-6xl">The buyers you already talk to can use your code.</h2>
          <p className="mt-4 text-base leading-relaxed text-[#d5ddd8]">Sign in. Choose the code. It is active immediately.</p>
          <Link href="/partners/apply/" className="mx-auto mt-8 flex h-14 w-full items-center justify-center rounded-full bg-[#f4f6f4] text-base font-bold text-[#101412] sm:max-w-sm">{cta}</Link>
        </div>
      </section>
      <PartnerStickyCta />
    </div>
  );
}

function Milestone({ step, title, reward, body, featured = false }: { step: string; title: string; reward: string; body: string; featured?: boolean }) {
  return (
    <li className={`rounded-3xl border p-6 md:p-8 ${featured ? "border-[#f4f6f4] bg-[#f4f6f4] text-[#101412]" : "border-white/10 bg-[#181c1a]"}`}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <p className={`text-sm font-semibold tracking-[0.16em] uppercase ${featured ? "text-[#3d4a44]" : "text-[#d5ddd8]"}`}>{step}</p>
        <p className="text-3xl font-bold tracking-tight md:text-4xl">{reward}</p>
      </div>
      <h3 className="mt-4 text-2xl font-bold">{title}</h3>
      <p className={`mt-3 max-w-3xl text-base leading-relaxed ${featured ? "text-[#24302c]" : "text-[#d5ddd8]"}`}>{body}</p>
    </li>
  );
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
