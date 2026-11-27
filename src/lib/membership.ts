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

export const membershipPerks = {
  member: [
    { label: "2.5× points per $1", included: true },
    { label: "Member discount on every order", included: false },
    { label: "Free Express 2-Day Shipping on every order", included: false },
    { label: "Early access + member drops", included: false },
    { label: "Priority fulfillment (ships first)", included: false },
  ],
  vip: [
    { label: "5× points per $1", included: true },
    { label: "7.5% off every order", included: true },
    { label: "Early access + member drops", included: true },
    { label: "Priority fulfillment (ships first)", included: true },
    { label: "Free Express 2-Day Shipping on every order", included: false },
  ],
  founder: [
    { label: "10× points per $1", included: true },
    { label: "10% off every order", included: true },
    { label: "Free Express 2-Day Shipping on every order", included: true },
    { label: "Early access + member drops", included: true },
    { label: "Priority fulfillment (ships first)", included: true },
    { label: "+2,500 bonus points / month", included: true },
  ],
} as const;
