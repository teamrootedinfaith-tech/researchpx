"use client";

import { CtaBand } from "@/components/cta-band";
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
    subtitle: "Free 2–3 Day Priority Shipping on every order, plus 2,500 bonus points each month.",
    tone: "dark" as const,
    cta: "Choose Founder",
  },
];

export function MembershipPlans() {
  const [cycle, setCycle] = useState<Cycle>("monthly");

  return (
    <div className="bg-[#efeee9] text-[#0d0d0d]">
      <section className="px-6 py-6 max-md:text-center sm:px-8 sm:py-16">
        <div className="mx-auto w-full max-w-[1100px]">
          <p className="text-[13px] font-medium tracking-[0.14em] text-[#087a43]">Membership</p>
          <h1 className="mt-2 text-[34px] leading-[1.05] font-bold tracking-tight text-balance text-[#0d0d0d] sm:text-6xl">
            Get more out of every order.
          </h1>
          <p className="mt-2 text-base leading-relaxed text-[#55585a]">
            An every-order discount, faster points, and early access. Cancel anytime.
          </p>
          <div className="mt-6 inline-flex max-w-full flex-wrap items-center gap-2 rounded-full border border-[#dcdcd8] bg-[#fafaf8] p-1 max-md:mx-auto" role="group" aria-label="Billing cycle">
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

      <section className="bg-[#f6f7f5] px-6 py-6">
        <div className="mx-auto w-full max-w-[760px] min-w-0">
        <h2 className="text-2xl font-bold tracking-tight max-md:text-center">Before you join.</h2>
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
              Free 2–3 Day Priority Shipping on orders $200+. Founder gets free 2–3 Day Priority Shipping on every order, with no minimum. Overnight Shipping stays $29.99. Member and VIP do not include the free Priority perk below $200.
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
            <dd className="mt-1 text-[#4d6558]">No penalty. Cancel from Account → Membership & Points.</dd>
          </div>
          <div>
            <dt className="font-semibold">Research use only. 21+</dt>
            <dd className="mt-1 text-[#4d6558]">Membership does not change the research-use terms. Not for human or veterinary use.</dd>
          </div>
        </dl>
        </div>
      </section>
      <CtaBand tone="white" title="Start with a free Member account." sub="Upgrade to VIP or Founder whenever you are ready." href="/account/" label="Create account" />
    </div>
  );
}

function CycleButton({ current, onClick, children }: { current: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={current}
      onClick={onClick}
      className={`inline-flex h-11 items-center rounded-full px-4 text-sm font-semibold ${current ? "bg-[#2bf28a] text-[#031a0e]" : "text-[#0d0d0d]"}`}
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
    <article className={`flex min-w-0 flex-col rounded-[18px] border bg-[#fafaf8] p-5 text-[#0d0d0d] sm:p-6 ${light ? "border-2 border-[#087a43]" : "border-[#dcdcd8]"}`}>
      {plan.popular && (
        <p className="mb-3 w-fit rounded-full bg-[#2bf28a] px-3 py-1 text-[10px] font-semibold tracking-[0.14em] text-[#031a0e]">MOST POPULAR</p>
      )}
      <h2 className="text-3xl font-[750] tracking-[-0.04em]">{plan.name}</h2>
      <p className="mt-2 text-sm leading-relaxed text-[#55585a]">{plan.subtitle}</p>
      <Price cycle={cycle} tier={plan.id} />
      <ul className="mt-5 grid flex-1 gap-2.5 text-sm">
        {perks.map((perk) => (
          <li key={perk.label} className={`flex gap-2 ${perk.included ? "" : "text-[#55585a]"}`}>
            <span aria-hidden="true" className={perk.included ? "text-[#087a43]" : ""}>
              {perk.included ? "✓" : "○"}
            </span>
            <span>{perk.label}</span>
          </li>
        ))}
      </ul>
        <Link
        href={href}
        className="mt-6 flex h-[52px] w-full items-center justify-center rounded-full bg-[#2bf28a] px-5 text-base font-bold text-[#031a0e]"
      >
        {plan.cta}
      </Link>
    </article>
  );
}

function Price({ cycle, tier }: { cycle: Cycle; tier: "member" | "vip" | "founder" }) {
  const muted = "text-[#55585a]";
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
        <span className="mt-2 inline-flex rounded-full bg-[#2bf28a] px-2.5 py-1 text-[11px] font-semibold text-[#031a0e]">
          Save {moneyExact(math.saved)}
        </span>
      )}
    </p>
  );
}
