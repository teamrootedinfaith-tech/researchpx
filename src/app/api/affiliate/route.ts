import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { scopedUserId } from "@/lib/affiliate";
import { affiliatePortal, parseRange } from "@/lib/affiliate-store";
import { withDb } from "@/lib/db-error";

async function report(request: Request) {
  const user = await getCurrentUser();
  const requested = new URL(request.url).searchParams.get("userId");
  const scope = scopedUserId(user?.id, requested);
  if (!scope.ok) return NextResponse.json({ error: "Not available." }, { status: scope.status });
  const url = new URL(request.url);
  const data = await affiliatePortal(scope.userId, parseRange({
    range: url.searchParams.get("range") ?? undefined,
    from: url.searchParams.get("from") ?? undefined,
    to: url.searchParams.get("to") ?? undefined,
  }));
  if (!data) return NextResponse.json({ error: "Not available." }, { status: 404 });
  return NextResponse.json(data, { headers: { "Cache-Control": "private, no-store" } });
}

export const GET = withDb("account", report);
