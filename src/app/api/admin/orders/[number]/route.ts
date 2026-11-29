import { NextResponse } from "next/server";
import { denyUnlessAdmin } from "@/lib/admin";
import { adminNotFound } from "@/lib/admin-http";
import { getAdminOrder } from "@/lib/admin-store";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, context: { params: Promise<{ number: string }> }) {
  const denied = await denyUnlessAdmin();
  if (denied) return denied;
  const { number } = await context.params;
  const order = await getAdminOrder(decodeURIComponent(number));
  if (!order) return adminNotFound();
  return NextResponse.json(order, { headers: { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" } });
}
