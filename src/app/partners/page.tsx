import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Partner program",
  description: "Earn 20% on every referred order, then 25% for life at 15 buyers. Your audience gets an extra 10% off their entire order, on top of storewide sales.",
};

const applyHref = "/partners/apply/";
const cta = "Claim your partner code →";

const faqs: { q: string; a: ReactNode }[] = [
  {
    q: "Does my 10% code work on top of store sales?",
    a: (
      <>
        <b className="text-[#0d1f17]">Yes.</b> Buyers get an extra 10% off their entire order <b className="text-[#0d1f17]">on top of whatever storewide sale is already running</b> — including our current 50% OFF sale.
      </>
    ),
  },
  {
    q: "When do I hit 25% for life?",
    a: (
      <>
        As soon as <b className="text-[#0d1f17]">15 different buyers</b> place a paid order with your code or link. Every order after that pays you <b className="text-[#0d1f17]">25%</b>.
      </>
    ),
  },
  {
    q: "How and when do I get paid?",
    a: (
      <>
        By <b className="text-[#0d1f17]">PayPal, Venmo, Zelle, or ACH</b> once you reach <b className="text-[#0d1f17]">$50</b>, after the 14-day window following shipment.
      </>
    ),
  },
  {
    q: "Do I need a big following?",
    a: (
      <>
        <b className="text-[#0d1f17]">No.</b> Your code is active immediately, and you earn <b className="text-[#0d1f17]">20% starting on your very first referral</b>.
      </>
    ),
  },
];

export default function PartnersPage() {
  return (
    <div className="overflow-x-clip bg-white text-[#0d1f17]">
      <section className="overflow-hidden bg-[radial-gradient(120%_140%_at_85%_20%,#0b8f4f_0%,#087a43_38%,#06582f_100%)] text-white">
        <div className="mx-auto grid w-full max-w-[1240px] items-center gap-14 px-10 pt-16 pb-16 max-[600px]:grid-cols-1 max-[600px]:gap-0 max-[600px]:px-[18px] max-[600px]:pt-[26px] max-[600px]:pb-[30px] max-[600px]:text-center min-[601px]:grid-cols-[1.12fr_0.88fr]">
          <div>
            <p className="inline-flex items-center gap-2.5 rounded-full border border-white/30 bg-white/[0.13] px-3.5 py-2 font-heading text-[13.5px] font-extrabold tracking-[0.14em] uppercase max-[600px]:justify-self-center max-[600px]:gap-2 max-[600px]:px-3 max-[600px]:py-1.5 max-[600px]:text-[11px] max-[600px]:tracking-[0.12em]">
              <i className="size-2 rounded-full bg-white" aria-hidden="true" />
              ResearchPX Partner Program
            </p>
            <h1 className="mt-[22px] font-heading text-[70px] leading-[0.96] font-black tracking-[-0.035em] max-[600px]:mt-4 max-[600px]:text-[40px] max-[600px]:leading-none max-[600px]:tracking-[-0.03em]">
              <span className="block">Earn 20% on every order.</span>
              <span className="block text-[#d8f3e4]">25% for life.</span>
            </h1>
            <p className="mt-[22px] max-w-[600px] text-[21px] leading-[1.5] text-white max-[600px]:mx-auto max-[600px]:mt-3.5 max-[600px]:text-[16.5px] max-[600px]:leading-[1.45]">
              Your audience gets an <b className="font-bold">extra 10% off their entire order</b> — <b className="font-bold">on top of whatever sale is already running in our store.</b>
            </p>
            <div className="mt-[34px] flex flex-wrap items-center gap-[22px] max-[600px]:mt-5 max-[600px]:flex-col max-[600px]:gap-3">
              <Link href={applyHref} className="inline-flex h-[60px] items-center justify-center rounded-full bg-white px-[34px] font-heading text-[18px] font-extrabold tracking-[0.03em] whitespace-nowrap text-[#087a43] uppercase shadow-[0_12px_28px_rgba(0,0,0,.18)] max-[600px]:h-[54px] max-[600px]:w-full max-[600px]:px-5 max-[600px]:text-[16px]">
                {cta}
              </Link>
              <span className="text-[15px] font-semibold text-[#e6f6ec] max-[600px]:text-[13.5px]">Free to join · Your code is active immediately</span>
            </div>
          </div>
          <div className="relative max-[600px]:mx-2 max-[600px]:mt-[30px] max-[600px]:mb-2">
            <div className="overflow-hidden rounded-[26px] border-[6px] border-white/90 bg-[#eef6f1] shadow-[0_26px_60px_rgba(0,0,0,.28)] max-[600px]:rounded-[20px] max-[600px]:border-4">
              <Image
                src="/images/studio-vials/hero-home.webp"
                alt="ResearchPX vials"
                width={900}
                height={900}
                loading="eager"
                fetchPriority="high"
                className="aspect-square h-auto w-full object-cover"
              />
            </div>
            <div className="absolute -top-[18px] -left-[22px] flex items-center gap-3 rounded-2xl bg-white px-4 py-3 text-[#0d1f17] shadow-[0_14px_30px_rgba(0,0,0,.22)] max-[600px]:-top-4 max-[600px]:-left-2.5 max-[600px]:gap-[9px] max-[600px]:rounded-[13px] max-[600px]:px-3 max-[600px]:py-[9px]">
              <span className="grid h-10 min-w-10 shrink-0 place-items-center rounded-[11px] bg-[#087a43] px-1.5 font-heading text-[13px] font-black whitespace-nowrap text-white max-[600px]:h-8 max-[600px]:min-w-8 max-[600px]:rounded-[9px] max-[600px]:px-1 max-[600px]:text-[11px]">+10%</span>
              <span>
                <small className="block font-heading text-[11.5px] font-extrabold tracking-[0.1em] text-[#4d6358] uppercase max-[600px]:text-[9.5px] max-[600px]:tracking-[0.08em]">Your audience gets</small>
                <b className="mt-px block font-heading text-[18px] font-black tracking-[-0.01em] text-[#0d1f17] max-[600px]:text-[14.5px]">Extra 10% off + storewide sales</b>
              </span>
            </div>
            <div className="absolute -right-5 -bottom-[18px] flex items-center gap-3 rounded-2xl bg-white px-4 py-3 text-[#0d1f17] shadow-[0_14px_30px_rgba(0,0,0,.22)] max-[600px]:-right-2.5 max-[600px]:-bottom-4 max-[600px]:gap-[9px] max-[600px]:rounded-[13px] max-[600px]:px-3 max-[600px]:py-[9px]">
              <span className="grid size-10 shrink-0 place-items-center rounded-[11px] bg-[#087a43] font-heading text-[15px] font-black text-white max-[600px]:size-8 max-[600px]:rounded-[9px] max-[600px]:text-[12px]">%</span>
              <span>
                <small className="block font-heading text-[11.5px] font-extrabold tracking-[0.1em] text-[#4d6358] uppercase max-[600px]:text-[9.5px] max-[600px]:tracking-[0.08em]">You earn</small>
                <b className="mt-px block font-heading text-[18px] font-black tracking-[-0.01em] text-[#0d1f17] max-[600px]:text-[14.5px]">20% → 25% commission</b>
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-20 max-[600px]:py-[52px]">
        <div className="mx-auto w-full max-w-[1240px] px-10 max-[600px]:px-[18px]">
          <div className="mb-10 text-center max-[600px]:mb-[26px]">
            <p className="font-heading text-[13px] font-extrabold tracking-[0.16em] text-[#087a43] uppercase">The deal at a glance</p>
            <h2 className="mt-2.5 font-heading text-[44px] leading-[1.02] font-black tracking-[-0.03em] max-[600px]:text-[31px]">Simple for you. Better for your buyers.</h2>
          </div>
          <div className="grid grid-cols-3 gap-[22px] max-[600px]:grid-cols-1 max-[600px]:gap-3.5">
            <article className="rounded-[22px] border-[1.5px] border-[#087a43] bg-[#087a43] px-[30px] pt-8 pb-[30px] text-white shadow-[0_20px_44px_rgba(8,122,67,.24)] max-[600px]:rounded-[18px] max-[600px]:px-[22px] max-[600px]:py-6">
              <p className="font-heading text-[46px] leading-none font-black tracking-[-0.035em] text-white max-[600px]:text-[38px]">Extra 10% Off</p>
              <h3 className="mt-3.5 font-heading text-[22px] font-extrabold tracking-[-0.01em] max-[600px]:mt-2.5 max-[600px]:text-[20px]">For your audience</h3>
              <p className="mt-2.5 text-[16.5px] leading-[1.55] text-[#eaf7ef] max-[600px]:text-[15.5px]">On their <b className="text-white">entire order</b>, stacked <b className="text-white">on top of any storewide sale</b> — including our current 50% OFF sale.</p>
              <div className="mt-[18px] flex flex-nowrap items-center gap-2 font-heading text-[13px] font-extrabold tracking-[0.04em] uppercase">
                <span className="rounded-[9px] border border-white/35 bg-white/[0.16] px-[11px] py-[7px] whitespace-nowrap">Store sale</span>
                <i className="text-[17px] not-italic">+</i>
                <span className="rounded-[9px] border border-white/35 bg-white/[0.16] px-[11px] py-[7px] whitespace-nowrap">Extra 10% off</span>
              </div>
            </article>
            <article className="rounded-[22px] border-[1.5px] border-[#d6e6dc] bg-white px-[30px] pt-8 pb-[30px] max-[600px]:rounded-[18px] max-[600px]:px-[22px] max-[600px]:py-6">
              <p className="font-heading text-[46px] leading-none font-black tracking-[-0.035em] text-[#087a43] max-[600px]:text-[38px]">20% Every Order</p>
              <h3 className="mt-3.5 font-heading text-[22px] font-extrabold tracking-[-0.01em] max-[600px]:mt-2.5 max-[600px]:text-[20px]">Paid in cash</h3>
              <p className="mt-2.5 text-[16.5px] leading-[1.55] text-[#4d6358] max-[600px]:text-[15.5px]">Earn <b className="text-[#0d1f17]">20% cash commission</b> on every referred order, starting with your very first referral. No minimums to start earning.</p>
            </article>
            <article className="rounded-[22px] border-[1.5px] border-[#d6e6dc] bg-white px-[30px] pt-8 pb-[30px] max-[600px]:rounded-[18px] max-[600px]:px-[22px] max-[600px]:py-6">
              <p className="font-heading text-[46px] leading-none font-black tracking-[-0.035em] text-[#087a43] max-[600px]:text-[38px]">25% For Life</p>
              <h3 className="mt-3.5 font-heading text-[22px] font-extrabold tracking-[-0.01em] max-[600px]:mt-2.5 max-[600px]:text-[20px]">Unlocked at 15 buyers</h3>
              <p className="mt-2.5 text-[16.5px] leading-[1.55] text-[#4d6358] max-[600px]:text-[15.5px]">Refer <b className="text-[#0d1f17]">15 different buyers</b> and your commission goes up to <b className="text-[#0d1f17]">25% permanently</b> on every order after that.</p>
            </article>
          </div>
        </div>
      </section>

      <section className="border-y border-[#d6e6dc] bg-[#f4f9f6] py-20 max-[600px]:py-[52px]">
        <div className="mx-auto w-full max-w-[1240px] px-10 max-[600px]:px-[18px]">
          <div className="mb-10 text-center max-[600px]:mb-[26px]">
            <p className="font-heading text-[13px] font-extrabold tracking-[0.16em] text-[#087a43] uppercase">How it works</p>
            <h2 className="mt-2.5 font-heading text-[44px] leading-[1.02] font-black tracking-[-0.03em] max-[600px]:text-[31px]">3 simple steps</h2>
          </div>
          <ol className="grid grid-cols-3 gap-[22px] max-[600px]:grid-cols-1 max-[600px]:gap-3.5">
            <li className="rounded-[22px] border-[1.5px] border-[#d6e6dc] bg-white px-7 py-[30px] max-[600px]:grid max-[600px]:grid-cols-[42px_1fr] max-[600px]:gap-x-4 max-[600px]:rounded-[18px] max-[600px]:px-5 max-[600px]:py-[22px]">
              <span className="grid size-[46px] place-items-center rounded-full bg-[#087a43] font-heading text-[21px] font-black text-white max-[600px]:row-span-2 max-[600px]:size-[42px] max-[600px]:text-[19px]">1</span>
              <h3 className="mt-[18px] font-heading text-[22px] font-extrabold tracking-[-0.01em] max-[600px]:mt-0 max-[600px]:self-center max-[600px]:text-[20px]">Claim your code</h3>
              <p className="mt-[9px] text-[16.5px] leading-[1.55] text-[#4d6358] max-[600px]:col-start-2 max-[600px]:text-[15.5px]">Sign in and pick your custom code (4–16 letters or numbers). It’s <b className="text-[#0d1f17]">active immediately</b>.</p>
            </li>
            <li className="rounded-[22px] border-[1.5px] border-[#d6e6dc] bg-white px-7 py-[30px] max-[600px]:grid max-[600px]:grid-cols-[42px_1fr] max-[600px]:gap-x-4 max-[600px]:rounded-[18px] max-[600px]:px-5 max-[600px]:py-[22px]">
              <span className="grid size-[46px] place-items-center rounded-full bg-[#087a43] font-heading text-[21px] font-black text-white max-[600px]:row-span-2 max-[600px]:size-[42px] max-[600px]:text-[19px]">2</span>
              <h3 className="mt-[18px] font-heading text-[22px] font-extrabold tracking-[-0.01em] max-[600px]:mt-0 max-[600px]:self-center max-[600px]:text-[20px]">Share your code or link</h3>
              <p className="mt-[9px] text-[16.5px] leading-[1.55] text-[#4d6358] max-[600px]:col-start-2 max-[600px]:text-[15.5px]">Your link tracks for <b className="text-[#0d1f17]">60 days</b>, and your code gives buyers an <b className="text-[#0d1f17]">extra 10% off on top of any store sale</b>.</p>
            </li>
            <li className="rounded-[22px] border-[1.5px] border-[#d6e6dc] bg-white px-7 py-[30px] max-[600px]:grid max-[600px]:grid-cols-[42px_1fr] max-[600px]:gap-x-4 max-[600px]:rounded-[18px] max-[600px]:px-5 max-[600px]:py-[22px]">
              <span className="grid size-[46px] place-items-center rounded-full bg-[#087a43] font-heading text-[21px] font-black text-white max-[600px]:row-span-2 max-[600px]:size-[42px] max-[600px]:text-[19px]">3</span>
              <h3 className="mt-[18px] font-heading text-[22px] font-extrabold tracking-[-0.01em] max-[600px]:mt-0 max-[600px]:self-center max-[600px]:text-[20px]">Get paid</h3>
              <p className="mt-[9px] text-[16.5px] leading-[1.55] text-[#4d6358] max-[600px]:col-start-2 max-[600px]:text-[15.5px]">Earn <b className="text-[#0d1f17]">20% on every order</b> (25% for life at 15 buyers). Paid via PayPal, Venmo, Zelle, or ACH — $50 minimum, 14 days after shipment.</p>
            </li>
          </ol>
        </div>
      </section>

      <section className="bg-white py-20 max-[600px]:py-[52px]">
        <div className="mx-auto w-full max-w-[860px] px-10 max-[600px]:px-[18px]">
          <div className="mb-10 text-center max-[600px]:mb-[26px]">
            <p className="font-heading text-[13px] font-extrabold tracking-[0.16em] text-[#087a43] uppercase">Quick FAQ</p>
            <h2 className="mt-2.5 font-heading text-[44px] leading-[1.02] font-black tracking-[-0.03em] max-[600px]:text-[31px]">Your questions, answered</h2>
          </div>
          {faqs.map((item) => (
            <article key={item.q} className="mb-3.5 rounded-[18px] border-[1.5px] border-[#d6e6dc] bg-white px-7 py-6 max-[600px]:rounded-2xl max-[600px]:px-[18px] max-[600px]:py-[18px]">
              <h3 className="flex items-start gap-3 font-heading text-[20px] font-extrabold tracking-[-0.005em] max-[600px]:gap-2.5 max-[600px]:text-[17.5px]">
                <em className="shrink-0 font-black text-[#087a43] not-italic">Q.</em>
                {item.q}
              </h3>
              <p className="mt-2 pl-7 text-[16.5px] leading-[1.6] text-[#4d6358] max-[600px]:pl-6 max-[600px]:text-[15.5px]">{item.a}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-[#f4f9f6] pb-20 max-[600px]:pb-[52px]">
        <div className="mx-auto w-full max-w-[1240px] px-10 max-[600px]:px-[18px]">
          <div className="rounded-[28px] bg-[#087a43] px-12 py-14 text-center text-white max-[600px]:rounded-[22px] max-[600px]:px-[22px] max-[600px]:py-[38px]">
            <h2 className="font-heading text-[44px] leading-[1.02] font-black tracking-[-0.03em] max-[600px]:text-[31px]">Ready to start earning?</h2>
            <p className="mx-auto mt-3.5 max-w-[620px] text-[18px] leading-[1.5] text-[#eaf7ef] max-[600px]:text-[16px]">Claim your code in under a minute. Earn 20% on every order, and your audience saves an extra 10% on top of any store sale.</p>
            <Link href={applyHref} className="mt-7 inline-flex h-[60px] items-center justify-center rounded-full bg-white px-[34px] font-heading text-[18px] font-extrabold tracking-[0.03em] whitespace-nowrap text-[#087a43] uppercase shadow-[0_12px_28px_rgba(0,0,0,.18)] max-[600px]:h-[54px] max-[600px]:w-full max-[600px]:px-4 max-[600px]:text-[15px]">
              {cta}
            </Link>
            <small className="mt-4 block text-[14px] font-semibold text-[#d8f3e4]">Sign in · Choose your code · Share it</small>
          </div>
        </div>
      </section>
    </div>
  );
}
