"use client";

import { useAccount } from "@/app/account/_components/account-data";
import { StatusPill, VerifyBanner, cardClass, pointsHint } from "@/app/account/_components/account-bits";
import { CardPayment } from "@/components/card-payment";
import { moneyExact } from "@/lib/catalog";
import { membershipAnnualSavings, membershipPerks, membershipPrices } from "@/lib/membership";
import { Check, X } from "lucide-react";
import { useState } from "react";

export function MembershipScreen() {
  const { user, tier, cycle, points, membershipNote, membershipPayment, choosePlan } = useAccount();
  const [vipCycle, setVipCycle] = useState<"monthly" | "annual">(tier === "vip" && cycle === "annual" ? "annual" : "monthly");
  const [founderCycle, setFounderCycle] = useState<"monthly" | "annual">(tier === "founder" && cycle === "annual" ? "annual" : "monthly");
  if (!user.emailVerified) return <VerifyBanner user={user} />;
  const currentName = tier === "none" ? "No plan" : tier === "member" ? "Member" : `${tier === "vip" ? "VIP" : "Founder"} ${cycle === "annual" ? "Annual" : "Monthly"}`;
  const currentPrice = tier === "vip" || tier === "founder" ? (cycle === "annual" ? `${moneyExact(membershipPrices[tier].annual)} a year` : `${moneyExact(membershipPrices[tier].monthly)} a month`) : tier === "member" ? "Free" : "Choose a plan to earn points";
  return (
    <section className="grid min-w-0 gap-4">
      <div>
        <h1 className="text-[22px] font-semibold">Membership</h1>
        <p className="text-sm text-[#4d6558]">Your plan and points. Cancel anytime.</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className={`${cardClass} p-4`}>
          <p className="text-sm text-[#4d6558]">Current plan</p>
          <p className="mt-1 text-2xl font-semibold">{currentName}</p>
          <p className="text-sm text-[#4d6558]">{currentPrice}</p>
        </div>
        <div className={`${cardClass} p-4`}>
          <p className="text-sm text-[#4d6558]">Points</p>
          <p className="mt-1 text-2xl font-semibold">{points.toLocaleString()}</p>
          <p className="text-sm text-[#4d6558]">{pointsHint(points, tier)}</p>
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <PlanCard
          title="Member"
          price="Free"
          blurb="Start earning points on every order."
          perks={membershipPerks.member}
          current={tier === "member"}
          action="Choose Member"
          onChoose={() => choosePlan("member", "monthly")}
        />
        <PaidPlan
          title="VIP"
          tier="vip"
          selected={vipCycle}
          onSelect={setVipCycle}
          marked={tier === "vip"}
          current={tier === "vip" && ((vipCycle === "annual" && cycle === "annual") || (vipCycle === "monthly" && cycle !== "annual"))}
          onChoose={() => choosePlan("vip", vipCycle)}
        />
        <PaidPlan
          title="Founder"
          tier="founder"
          selected={founderCycle}
          onSelect={setFounderCycle}
          marked={tier === "founder"}
          current={tier === "founder" && ((founderCycle === "annual" && cycle === "annual") || (founderCycle === "monthly" && cycle !== "annual"))}
          onChoose={() => choosePlan("founder", founderCycle)}
        />
      </div>
      {tier !== "none" && (
        <section className={`${cardClass} flex flex-wrap items-center justify-between gap-3 p-4`}>
          <div>
            <h2 className="font-semibold">Cancel plan</h2>
            <p className="text-sm text-[#4d6558]">Stops future membership billing. Points already earned stay on this account.</p>
          </div>
          <button type="button" className="h-10 rounded-lg border border-[#e7b4b4] px-4 text-sm text-[#9b2c2c]" onClick={() => choosePlan("cancel", "monthly")}>
            Cancel plan
          </button>
        </section>
      )}
      {membershipNote && <p className="text-sm text-[#4d6558]">{membershipNote}</p>}
      {membershipPayment && (
        <div data-testid="membership-payment">
          <CardPayment
            clientSecret={membershipPayment.clientSecret}
            publishableKey={membershipPayment.publishableKey}
            orderNumber="membership"
            intro="Confirm the card to start this membership. Apple Pay and Google Pay show here when this browser and the Stripe account support them."
            doneMessage="Payment submitted. The plan turns on when Stripe confirms it."
            showWalletNote={false}
          />
        </div>
      )}
    </section>
  );
}

function PlanCard({
  title,
  price,
  blurb,
  perks,
  current,
  action,
  onChoose,
}: {
  title: string;
  price: string;
  blurb: string;
  perks: readonly { label: string; included: boolean }[];
  current: boolean;
  action: string;
  onChoose: () => void;
}) {
  return (
    <section className={`${cardClass} flex flex-col p-4 ${current ? "ring-2 ring-[#184a3c]" : ""}`}>
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="mt-2 text-3xl font-semibold">{price}</p>
      <p className="mt-2 text-sm text-[#4d6558]">{blurb}</p>
      <PerkList perks={perks} />
      <button type="button" disabled={current} className={`mt-4 h-11 rounded-lg text-sm font-medium ${current ? "bg-[#184a3c] text-white" : "border border-[#e3e8e5]"}`} onClick={onChoose}>
        {current ? "Current plan" : action}
      </button>
    </section>
  );
}

function PaidPlan({
  title,
  tier,
  selected,
  onSelect,
  marked,
  current,
  onChoose,
}: {
  title: string;
  tier: "vip" | "founder";
  selected: "monthly" | "annual";
  onSelect: (value: "monthly" | "annual") => void;
  marked: boolean;
  current: boolean;
  onChoose: () => void;
}) {
  const savings = membershipAnnualSavings(tier);
  const price = selected === "annual" ? membershipPrices[tier].annual : membershipPrices[tier].monthly;
  const showCurrent = current;
  return (
    <section className={`${cardClass} flex flex-col p-4 ${showCurrent ? "ring-2 ring-[#184a3c]" : ""}`}>
      <h2 className="flex items-center gap-2 text-lg font-semibold">
        {title}
        {marked && <StatusPill label="Current" tone="green" />}
      </h2>
      <p className="mt-2 text-3xl font-semibold">
        {moneyExact(price)} <span className="text-base font-medium text-[#4d6558]">/ {selected === "annual" ? "year" : "month"}</span>
      </p>
      <p className="mt-2 text-sm text-[#4d6558]">
        Annual {moneyExact(savings.annual)} · saves {moneyExact(savings.saved)} vs a year of monthly.
      </p>
      <div className="mt-3 flex min-w-0 flex-wrap gap-2">
        {(["monthly", "annual"] as const).map((item) => (
          <button key={item} type="button" className={`h-9 rounded-full px-3 text-sm ${selected === item ? "bg-[#184a3c] text-white" : "border border-[#e3e8e5]"}`} onClick={() => onSelect(item)}>
            {item === "monthly" ? "Monthly" : "Annual"} · {moneyExact(item === "monthly" ? membershipPrices[tier].monthly : membershipPrices[tier].annual)}
          </button>
        ))}
      </div>
      <PerkList perks={membershipPerks[tier]} />
      <button type="button" disabled={showCurrent} className={`mt-4 h-11 rounded-lg text-sm font-medium ${showCurrent ? "bg-[#184a3c] text-white" : "border border-[#e3e8e5]"}`} onClick={onChoose}>
        {showCurrent ? "Current plan" : `Choose ${title} ${selected === "annual" ? "Annual" : "Monthly"}`}
      </button>
    </section>
  );
}

function PerkList({ perks }: { perks: readonly { label: string; included: boolean }[] }) {
  return (
    <ul className="mt-3 grid gap-1 text-sm">
      {perks.map((perk) => (
        <li key={perk.label} className="flex items-start gap-2">
          {perk.included ? <Check className="mt-0.5 size-4 shrink-0 text-[#146c43]" /> : <X className="mt-0.5 size-4 shrink-0 text-[#9aa59f]" />}
          <span>{perk.label}</span>
        </li>
      ))}
    </ul>
  );
}
