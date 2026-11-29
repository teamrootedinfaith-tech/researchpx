import { NextResponse } from "next/server";
import { denyUnlessAdmin } from "@/lib/admin";
import { adminNotFound } from "@/lib/admin-http";
import { markOrderShipped } from "@/lib/admin-store";

export const dynamic = "force-dynamic";

export async function POST(request: Request, context: { params: Promise<{ number: string }> }) {
  const denied = await denyUnlessAdmin();
  if (denied) return denied;
  const { number } = await context.params;
  const body = (await request.json().catch(() => null)) as { carrier?: string; trackingNumber?: string } | null;
  const result = await markOrderShipped(decodeURIComponent(number), body?.carrier ?? "", body?.trackingNumber ?? "");
  if (!result.ok) {
    if (result.status === 400) {
      return NextResponse.json({ error: "Enter a carrier and a tracking number." }, { status: 400, headers: { "X-Robots-Tag": "noindex, nofollow" } });
    }
    return adminNotFound();
  }
  return NextResponse.json(result, { headers: { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" } });
}
