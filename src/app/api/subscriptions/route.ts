import { NextResponse } from "next/server";
import { withDb } from "@/lib/db-error";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { cadenceMonths, isCadence } from "@/lib/subscribe";
import { isProfileComplete } from "@/lib/profile";

async function listSubscriptions() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  if (!isProfileComplete(user)) return NextResponse.json({ error: "Finish your account before viewing subscriptions.", code: "profile" }, { status: 403 });
  if (!user.emailVerifiedAt) return NextResponse.json({ error: "Verify your email to view subscriptions.", code: "unverified" }, { status: 403 });
  const subscriptions = await prisma.subscription.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ subscriptions });
}

async function updateSubscription(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  if (!isProfileComplete(user)) return NextResponse.json({ error: "Finish your account before changing a subscription.", code: "profile" }, { status: 403 });
  if (!user.emailVerifiedAt) return NextResponse.json({ error: "Verify your email before changing a subscription.", code: "unverified" }, { status: 403 });
  const body = (await request.json().catch(() => null)) as { id?: string; action?: string } | null;
  if (!body?.id || !body.action) {
    return NextResponse.json({ error: "Choose a subscription action." }, { status: 400 });
  }
  const subscription = await prisma.subscription.findFirst({ where: { id: body.id, userId: user.id } });
  if (!subscription) return NextResponse.json({ error: "Subscription not found." }, { status: 404 });
  if (subscription.status === "cancelled") {
    return NextResponse.json({ error: "This subscription is already cancelled." }, { status: 400 });
  }

  if (body.action === "cancel") {
    const updated = await prisma.subscription.update({
      where: { id: subscription.id },
      data: { status: "cancelled" },
    });
    return NextResponse.json({ subscription: updated });
  }

  if (body.action === "pause") {
    const updated = await prisma.subscription.update({
      where: { id: subscription.id },
      data: { status: subscription.status === "paused" ? "active" : "paused" },
    });
    return NextResponse.json({ subscription: updated });
  }

  if (body.action === "skip") {
    if (!isCadence(subscription.cadence)) {
      return NextResponse.json({ error: "This cadence cannot be skipped." }, { status: 400 });
    }
    const base = subscription.nextDeliveryAt ?? new Date();
    const next = new Date(base);
    next.setMonth(next.getMonth() + cadenceMonths(subscription.cadence));
    const updated = await prisma.subscription.update({
      where: { id: subscription.id },
      data: { nextDeliveryAt: next, status: "active" },
    });
    return NextResponse.json({ subscription: updated });
  }

  return NextResponse.json({ error: "Unknown action." }, { status: 400 });
}

export const GET = withDb("account", listSubscriptions);
export const POST = withDb("account", updateSubscription);
