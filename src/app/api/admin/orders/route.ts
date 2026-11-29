import { NextResponse } from "next/server";
import { denyUnlessAdmin } from "@/lib/admin";
import { parseOrderStatus } from "@/lib/admin-http";
import { listAdminOrders, readPage } from "@/lib/admin-store";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const denied = await denyUnlessAdmin();
  if (denied) return denied;
  const url = new URL(request.url);
  const data = await listAdminOrders(parseOrderStatus(url.searchParams.get("status") ?? undefined), readPage(url.searchParams.get("page") ?? undefined));
  return NextResponse.json(data, { headers: { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" } });
}
