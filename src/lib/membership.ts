import { moneyExact } from "@/lib/catalog";
import { baseSku } from "@/lib/packs";

export const membershipTiers = ["none", "member", "vip", "founder"] as const;
export type MembershipTier = (typeof membershipTiers)[number];
export type MembershipCycle = "monthly" | "annual";

/** Same sizes kept off percentage discounts so they stay above cost. */
const noMemberDiscountSkus = new Set(["TB-500_10mg", "Selank_5mg"]);

export function isMembershipTier(value: unknown): value is MembershipTier {
  return value === "none" || value === "member" || value === "vip" || value === "founder";
}

export function membershipRate(tier: MembershipTier) {
  if (tier === "vip") return 0.075;
  if (tier === "founder") return 0.1;
  return 0;
}

export function pointsMultiplier(tier: MembershipTier) {
  if (tier === "member") return 2.5;
  if (tier === "vip") return 5;
  if (tier === "founder") return 10;
  return 0;
}

export function memberDiscountEligible(sku: string) {
  return !noMemberDiscountSkus.has(baseSku(sku));
}

/** Whole-dollar Stripe prices Rob confirmed. */
export const membershipPrices = {
  vip: { monthly: 19, annual: 199 },
  founder: { monthly: 89, annual: 790 },
} as const;

export function membershipAnnualSavings(tier: "vip" | "founder") {
  const monthly = membershipPrices[tier].monthly;
  const annual = membershipPrices[tier].annual;
  const yearAtMonthly = monthly * 12;
  return { monthly, annual, yearAtMonthly, saved: yearAtMonthly - annual };
}

export function membershipPriceSummary() {
  const vip = membershipAnnualSavings("vip");
  const founder = membershipAnnualSavings("founder");
  return `VIP is ${moneyExact(vip.monthly)} a month or ${moneyExact(vip.annual)} a year. A year of monthly VIP is ${moneyExact(vip.yearAtMonthly)}, so annual saves ${moneyExact(vip.saved)}. Founder is ${moneyExact(founder.monthly)} a month or ${moneyExact(founder.annual)} a year. A year of monthly Founder is ${moneyExact(founder.yearAtMonthly)}, so annual saves ${moneyExact(founder.saved)}.`;
}

export const membershipPerks = {
  member: [
    { label: "2.5× points per $1", included: true },
    { label: "Member discount on every order", included: false },
    { label: "Free Coldpack Fedex 2 Day Shipping on every order", included: false },
    { label: "Early access + member drops", included: false },
    { label: "Priority fulfillment (ships first)", included: false },
  ],
  vip: [
    { label: "5× points per $1", included: true },
    { label: "7.5% off every order", included: true },
    { label: "Early access + member drops", included: true },
    { label: "Priority fulfillment (ships first)", included: true },
    { label: "Free Coldpack Fedex 2 Day Shipping on every order", included: false },
  ],
  founder: [
    { label: "10× points per $1", included: true },
    { label: "10% off every order", included: true },
    { label: "Free Coldpack Fedex 2 Day Shipping on every order", included: true },
    { label: "Early access + member drops", included: true },
    { label: "Priority fulfillment (ships first)", included: true },
    { label: "+2,500 bonus points / month", included: true },
  ],
} as const;
