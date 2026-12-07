import { NextResponse } from "next/server";
import { withDb } from "@/lib/db-error";
import { loadOnHand } from "@/lib/stock-db";

async function listStock() {
  const counts = await loadOnHand();
  return NextResponse.json({ counts }, { headers: { "Cache-Control": "private, no-store" } });
}

export const GET = withDb("checkout", listStock);
