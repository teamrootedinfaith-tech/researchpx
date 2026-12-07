import { NextResponse } from "next/server";
import { withDb } from "@/lib/db-error";
import { normalizeStockLines, stockErrorFor } from "@/lib/stock-db";

async function checkCart(request: Request) {
  const body = (await request.json().catch(() => null)) as { lines?: unknown } | null;
  const error = await stockErrorFor(normalizeStockLines(body?.lines));
  if (error) return NextResponse.json({ error }, { status: 409 });
  return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "private, no-store" } });
}

export const POST = withDb("checkout", checkCart);
