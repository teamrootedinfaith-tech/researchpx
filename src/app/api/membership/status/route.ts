import { NextResponse } from "next/server";
import Stripe from "stripe";
import { membershipPriceId } from "@/lib/payments";

const expected = [
  { tier: "vip", cycle: "monthly", amount: 1999, interval: "month", intervalCount: 1 },
  { tier: "vip", cycle: "annual", amount: 19990, interval: "year", intervalCount: 1 },
  { tier: "founder", cycle: "monthly", amount: 8999, interval: "month", intervalCount: 1 },
  { tier: "founder", cycle: "annual", amount: 89990, interval: "year", intervalCount: 1 },
] as const;

function keyPrefix(value: string | undefined) {
  const text = (value ?? "")
    .replace(/^\uFEFF/, "")
    .trim()
    .replace(/^['"]+|['"]+$/g, "")
    .trim();
  if (!text) return "";
  if (text.startsWith("pk_live")) return "pk_live";
  if (text.startsWith("pk_test")) return "pk_test";
  if (text.startsWith("sk_live")) return "sk_live";
  if (text.startsWith("sk_test")) return "sk_test";
  if (text.startsWith("rk_live")) return "rk_live";
  if (text.startsWith("rk_test")) return "rk_test";
  if (text.startsWith("pk_")) return "pk_";
  if (text.startsWith("sk_")) return "sk_";
  if (text.startsWith("rk_")) return "rk_";
  return "unrecognized";
}

function secretKind(value: string | undefined) {
  const text = value?.trim() ?? "";
  if (!text) return "missing";
  if (text.startsWith("sk_") || text.startsWith("rk_")) return "secret";
  if (text.startsWith("pk_")) return "publishable";
  return "other";
}

function stripeErrorCode(error: unknown) {
  if (!error || typeof error !== "object") return "retrieve_failed";
  if ("code" in error && typeof error.code === "string" && error.code) return error.code;
  if ("type" in error && error.type === "StripeAuthenticationError") return "invalid_api_key";
  if ("raw" in error) {
    const raw = (error as { raw?: { code?: unknown } }).raw;
    if (typeof raw?.code === "string" && raw.code) return raw.code;
  }
  return "retrieve_failed";
}

export async function GET() {
  const publishable = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
  const secret = process.env.STRIPE_SECRET_KEY;
  const kind = secretKind(secret);
  const stripe = kind === "secret" && secret ? new Stripe(secret) : null;
  const plans: Record<string, Record<string, unknown>> = {};

  for (const plan of expected) {
    const configured = Boolean(membershipPriceId(plan.tier, plan.cycle));
    const row: Record<string, unknown> = {
      configured,
      retrieved: false,
      active: null,
      amount: null,
      currency: null,
      interval: null,
      intervalCount: null,
      expectedAmount: plan.amount,
      expectedInterval: plan.interval,
      expectedIntervalCount: plan.intervalCount,
      amountMatches: false,
      intervalMatches: false,
      error: configured ? null : "missing",
    };
    if (configured && !stripe) {
      row.error = kind === "publishable" ? "secret_key_required" : "stripe_not_configured";
    }
    if (configured && stripe) {
      try {
        const price = await stripe.prices.retrieve(membershipPriceId(plan.tier, plan.cycle)!);
        const amount = price.unit_amount;
        const interval = price.recurring?.interval ?? null;
        const intervalCount = price.recurring?.interval_count ?? null;
        row.retrieved = true;
        row.active = price.active;
        row.amount = amount;
        row.currency = price.currency;
        row.interval = interval;
        row.intervalCount = intervalCount;
        row.amountMatches = amount === plan.amount && price.currency === "usd";
        row.intervalMatches = interval === plan.interval && intervalCount === plan.intervalCount;
        row.error = null;
      } catch (error) {
        row.error = stripeErrorCode(error);
      }
    }
    plans[plan.tier] ??= {};
    plans[plan.tier][plan.cycle] = row;
  }

  return NextResponse.json({
    publishableKeyPrefix: keyPrefix(publishable),
    secretKeyPrefix: keyPrefix(secret),
    secretKeyKind: kind,
    plans,
  });
}
