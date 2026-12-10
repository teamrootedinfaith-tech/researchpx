import { NextResponse } from "next/server";
import { withDb } from "@/lib/db-error";
import { loadCompareAt, loadOnHand } from "@/lib/stock-db";

async function listStock() {
  const [counts, compareAt] = await Promise.all([loadOnHand(), loadCompareAt()]);
  return NextResponse.json({ counts, compareAt }, { headers: { "Cache-Control": "private, no-store" } });
}

export const GET = withDb("checkout", listStock);
