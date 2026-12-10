import { NextResponse } from "next/server";
import { withDb } from "@/lib/db-error";
import { loadCompareAt, loadOnHand, loadPriceOverrides } from "@/lib/stock-db";

async function listStock() {
  const [counts, compareAt, prices] = await Promise.all([loadOnHand(), loadCompareAt(), loadPriceOverrides()]);
  return NextResponse.json({ counts, compareAt, prices }, { headers: { "Cache-Control": "private, no-store" } });
}

export const GET = withDb("checkout", listStock);
