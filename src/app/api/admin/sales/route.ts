import { NextResponse } from "next/server";
import { denyUnlessAdmin } from "@/lib/admin";
import { adminSales } from "@/lib/admin-store";
import { parseSalesRange } from "@/lib/admin-sales";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const denied = await denyUnlessAdmin();
  if (denied) return denied;
  const range = parseSalesRange(new URL(request.url).searchParams.get("range") ?? undefined);
  const sales = await adminSales(range);
  return NextResponse.json(sales, { headers: { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" } });
}
