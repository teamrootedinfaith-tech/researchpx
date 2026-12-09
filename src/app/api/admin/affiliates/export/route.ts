import { NextResponse } from "next/server";
import { denyUnlessAdmin } from "@/lib/admin";
import { ordersCsv, parseRange, summaryCsv } from "@/lib/affiliate-store";
import { withDb } from "@/lib/db-error";

async function exportCsv(request: Request) {
  const denied = await denyUnlessAdmin();
  if (denied) return denied;
  const url = new URL(request.url);
  const range = parseRange({
    range: url.searchParams.get("range") ?? undefined,
    from: url.searchParams.get("from") ?? undefined,
    to: url.searchParams.get("to") ?? undefined,
  });
  const kind = url.searchParams.get("kind") === "summary" ? "summary" : "orders";
  const body = kind === "summary" ? await summaryCsv(range) : await ordersCsv(range);
  return new NextResponse(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="affiliates-${kind}.csv"`,
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}

export const GET = withDb("account", exportCsv);
