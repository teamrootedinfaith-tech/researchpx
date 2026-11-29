import { NextResponse } from "next/server";
import { withDb } from "@/lib/db-error";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { isMembershipTier, membershipPerks, type MembershipCycle, type MembershipTier } from "@/lib/membership";
import { startMembershipBilling } from "@/lib/payments";
import { isProfileComplete } from "@/lib/profile";

function payload(user: { membershipTier: string; membershipCycle: string; pointsBalance: number }) {
  const tier = isMembershipTier(user.membershipTier) ? user.membershipTier : "none";
  return {
    membershipTier: tier,
    membershipCycle: user.membershipCycle,
    pointsBalance: user.pointsBalance,
    perks: tier === "none" ? [] : membershipPerks[tier],
  };
}

async function readMembership() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ authenticated: false, membership: null });
  if (!isProfileComplete(user) || !user.emailVerifiedAt) return NextResponse.json({ authenticated: true, emailVerified: Boolean(user.emailVerifiedAt), membership: null });
  return NextResponse.json({ authenticated: true, emailVerified: true, membership: payload(user) });
}

async function saveMembership(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  if (!isProfileComplete(user)) return NextResponse.json({ error: "Finish your account before changing membership.", code: "profile" }, { status: 403 });
  if (!user.emailVerifiedAt) return NextResponse.json({ error: "Verify your email before changing membership.", code: "unverified" }, { status: 403 });
  const body = (await request.json().catch(() => null)) as { action?: string; tier?: string; cycle?: string } | null;
  if (body?.action === "cancel") {
    const updated = await prisma.user.update({
      where: { id: user.id },
      data: { membershipTier: "none", membershipCycle: "" },
    });
    return NextResponse.json({ membership: payload(updated), billing: "cancelled" });
  }
  const tier = body?.tier;
  const cycle = body?.cycle === "annual" ? "annual" : "monthly";
  if (tier !== "member" && tier !== "vip" && tier !== "founder") {
    return NextResponse.json({ error: "Choose Member, VIP, or Founder." }, { status: 400 });
  }
  let billing: "saved" | "pending_keys" | "stripe" = "saved";
  let stripeSubscriptionId: string | null = null;
  if (tier !== "member") {
    const started = await startMembershipBilling({
      email: user.email || "",
      tier,
      cycle: cycle as MembershipCycle,
      userId: user.id,
    });
    billing = started.ready ? "stripe" : "pending_keys";
    stripeSubscriptionId = started.ready ? started.subscriptionId : null;
  }
  const updated = await prisma.user.update({
    where: { id: user.id },
    data: {
      membershipTier: tier as MembershipTier,
      membershipCycle: tier === "member" ? "" : cycle,
    },
  });
  return NextResponse.json({ membership: payload(updated), billing, stripeSubscriptionId });
}

export const GET = withDb("account", readMembership);
export const POST = withDb("account", saveMembership);
