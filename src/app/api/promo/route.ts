import { NextResponse } from "next/server";
import { applyPromo, promoCodes } from "@/lib/commerce";
import { withDb } from "@/lib/db-error";
import { promoExtras } from "@/lib/partner-store";
import { normalizeCode, partnerDiscount } from "@/lib/partners";

async function check(request: Request) {
  const code = new URL(request.url).searchParams.get("code") ?? "";
  const local = applyPromo(0, code);
  if (local.ok && local.code) {
    return NextResponse.json({ ok: true, code: local.code, rate: promoCodes[local.code] ?? 0 });
  }
  const extras = await promoExtras(code);
  const normalized = normalizeCode(code);
  const rate = extras[normalized];
  if (rate == null) return NextResponse.json({ ok: false, error: "That promo code is not valid." }, { status: 404 });
  return NextResponse.json({ ok: true, code: normalized, rate: rate || partnerDiscount });
}

export const GET = withDb("checkout", check);
