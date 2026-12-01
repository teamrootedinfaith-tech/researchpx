"use client";

import { moneyExact } from "@/lib/catalog";
import { membershipAnnualSavings, membershipPerks, membershipPriceSummary, membershipPrices } from "@/lib/membership";
import Link from "next/link";
import { useState, type ReactNode } from "react";

type Cycle = "monthly" | "annual";

const plans = [
  {
    id: "member" as const,
    name: "Member",
    subtitle: "Start earning points on every order.",
    tone: "dark" as const,
    cta: "Create account",
    href: "/account/",
  },
  {
    id: "vip" as const,
    name: "VIP",
    subtitle: "Early access to drops + faster earnings.",
    tone: "light" as const,
    cta: "Choose VIP",
    popular: true,
  },
  {
    id: "founder" as const,
    name: "Founder",
    subtitle: "Free Coldpack Fedex 2 Day Shipping on every order, plus 2,500 bonus points each month.",
    tone: "dark" as const,
    cta: "Choose Founder",
  },
];

export function MembershipPlans() {
  const [cycle, setCycle] = useState<Cycle>("monthly");

  return (
    <div className="bg-white text-[#14342f]">
      <section className="relative overflow-hidden bg-[#14342f] text-white">
        <div className="home-hero-glow pointer-events-none absolute inset-0 opacity-80" aria-hidden="true" />
        <div className="relative mx-auto w-full max-w-[1100px] px-4 py-14 sm:px-8 sm:py-20">
          <p className="font-mono text-[0.68rem] tracking-[0.18em] text-[#8fbfa4]">MEMBERSHIP</p>
          <h1 className="mt-3 max-w-[14ch] text-[2.7rem] leading-[0.92] font-[750] tracking-[-0.05em] text-balance sm:text-6xl">
            Get more out of every order.
          </h1>
          <p className="mt-4 max-w-[40rem] text-sm leading-relaxed text-[#d5dfdb] sm:text-base">
            Faster point earnings, an every-order discount, and early product access. Every order of $200 or more includes Free Coldpack Fedex 2 Day Shipping. Founder gets Free Coldpack Fedex 2 Day Shipping on every order, with no minimum. Cancel anytime, no penalty.
          </p>
          <div className="mt-8 inline-flex max-w-full flex-wrap items-center gap-2 rounded-full bg-white/10 p-1" role="group" aria-label="Billing cycle">
            <CycleButton current={cycle === "monthly"} onClick={() => setCycle("monthly")}>
              Monthly
            </CycleButton>
            <CycleButton current={cycle === "annual"} onClick={() => setCycle("annual")}>
              Annual
            </CycleButton>
          </div>
        </div>
      </section>

      <section className="mx-auto grid w-full max-w-[1100px] min-w-0 gap-4 px-4 py-10 sm:px-8 lg:grid-cols-3 lg:items-stretch">
        {plans.map((plan) => (
          <TierCard key={plan.id} plan={plan} cycle={cycle} />
        ))}
      </section>

      <section className="mx-auto w-full max-w-[760px] min-w-0 px-4 pb-16 sm:px-8">
        <h2 className="text-3xl font-[750] tracking-[-0.04em]">Before you join</h2>
        <dl className="mt-5 grid gap-4 text-sm leading-relaxed">
          <div>
            <dt className="font-semibold">Discounts do not stack</dt>
            <dd className="mt-1 text-[#4d6558]">
              A membership percentage, Subscribe & Save, and the bank or crypto discount do not combine. Checkout applies the single highest eligible discount. TB-500 10 mg and Selank 5 mg stay at list price under a membership percentage.
            </dd>
          </div>
          <div>
            <dt className="font-semibold">Shipping</dt>
            <dd className="mt-1 text-[#4d6558]">
              Free Coldpack Fedex 2 Day Shipping on orders $200+. Founder gets Free Coldpack Fedex 2 Day Shipping on every order, with no minimum. Member and VIP do not include that perk below $200.
            </dd>
          </div>
          <div>
            <dt className="font-semibold">Points</dt>
            <dd className="mt-1 text-[#4d6558]">
              Member earns 2.5× points per dollar, VIP 5×, and Founder 10×. Founder also includes 2,500 bonus points each month.
            </dd>
          </div>
          <div>
            <dt className="font-semibold">Plan prices</dt>
            <dd className="mt-1 text-[#4d6558]">{membershipPriceSummary()}</dd>
          </div>
          <div>
            <dt className="font-semibold">Cancel anytime</dt>
            <dd className="mt-1 text-[#4d6558]">No penalty. Cancel from Account → Membership & Points. Paid billing starts when Stripe price IDs are connected.</dd>
          </div>
          <div>
            <dt className="font-semibold">Research use only. 21+</dt>
            <dd className="mt-1 text-[#4d6558]">Membership does not change the research-use terms. Not for human or veterinary use.</dd>
          </div>
        </dl>
      </section>
    </div>
  );
}

function CycleButton({ current, onClick, children }: { current: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={current}
      onClick={onClick}
      className={`inline-flex h-11 items-center rounded-full px-4 text-sm font-semibold ${current ? "bg-white text-[#14342f]" : "text-white"}`}
    >
      {children}
    </button>
  );
}

function TierCard({
  plan,
  cycle,
}: {
  plan: (typeof plans)[number];
  cycle: Cycle;
}) {
  const light = plan.tone === "light";
  const perks = membershipPerks[plan.id];
  const href =
    plan.id === "member"
      ? "/account/"
      : `/account/?plan=${plan.id}&cycle=${cycle}#membership`;
  return (
    <article className={`flex min-w-0 flex-col rounded-[18px] border p-5 sm:p-6 ${light ? "border-[#d8ded5] bg-white text-[#14342f] shadow-[0_16px_40px_rgba(20,52,47,0.08)]" : "border-white/10 bg-[#14342f] text-white"}`}>
      {plan.popular && (
        <p className="mb-3 w-fit rounded-full bg-[#184a3c] px-3 py-1 text-[10px] font-semibold tracking-[0.14em] text-white">MOST POPULAR</p>
      )}
      <h2 className="text-3xl font-[750] tracking-[-0.04em]">{plan.name}</h2>
      <p className={`mt-2 text-sm leading-relaxed ${light ? "text-[#4d6558]" : "text-[#c5d0cb]"}`}>{plan.subtitle}</p>
      <Price cycle={cycle} tier={plan.id} light={light} />
      <ul className="mt-5 grid flex-1 gap-2.5 text-sm">
        {perks.map((perk) => (
          <li key={perk.label} className={`flex gap-2 ${perk.included ? "" : light ? "text-[#8aa094]" : "text-white/40"}`}>
            <span aria-hidden="true" className={perk.included ? "text-[#438362]" : ""}>
              {perk.included ? "✓" : "○"}
            </span>
            <span>{perk.label}</span>
          </li>
        ))}
      </ul>
      <Link
        href={href}
        className={`mt-6 inline-flex h-12 items-center justify-center rounded-full px-5 text-sm font-semibold ${
          light ? "bg-[#184a3c] text-white" : "border border-white/40 text-white"
        }`}
      >
        {plan.cta}
      </Link>
    </article>
  );
}

function Price({ cycle, tier, light }: { cycle: Cycle; tier: "member" | "vip" | "founder"; light: boolean }) {
  const muted = light ? "text-[#4d6558]" : "text-[#c5d0cb]";
  if (tier === "member") {
    return (
      <p className="mt-5">
        <span className="text-4xl font-[750] tracking-[-0.04em]">Free</span>
        <span className={`mt-1 block text-sm ${muted}`}>No monthly fee</span>
      </p>
    );
  }
  const annual = cycle === "annual";
  const price = membershipPrices[tier];
  const math = membershipAnnualSavings(tier);
  const main = annual ? `${moneyExact(price.annual)}/yr` : `${moneyExact(price.monthly)}/mo`;
  const sub = annual
    ? `12 × ${moneyExact(price.monthly)} is ${moneyExact(math.yearAtMonthly)}`
    : `or ${moneyExact(price.annual)} billed yearly`;
  return (
    <p className="mt-5">
      <span className="text-4xl font-[750] tracking-[-0.04em]">{main}</span>
      <span className={`mt-1 block text-sm ${muted}`}>{sub}</span>
      {annual && (
        <span className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${light ? "bg-[#e8f0e5] text-[#184a3c]" : "bg-[#438362] text-white"}`}>
          Save {moneyExact(math.saved)}
        </span>
      )}
    </p>
  );
}
