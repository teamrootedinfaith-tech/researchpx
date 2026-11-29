import { NextResponse } from "next/server";
import { denyUnlessAdmin } from "@/lib/admin";
import { listAdminInventory, saveAdminInventory } from "@/lib/admin-store";

export const dynamic = "force-dynamic";

export async function GET() {
  const denied = await denyUnlessAdmin();
  if (denied) return denied;
  const rows = await listAdminInventory();
  return NextResponse.json({ rows }, { headers: { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" } });
}

export async function POST(request: Request) {
  const denied = await denyUnlessAdmin();
  if (denied) return denied;
  const body = (await request.json().catch(() => null)) as { sku?: string; onHand?: number; lowStockThreshold?: number } | null;
  const saved = await saveAdminInventory(body?.sku ?? "", Number(body?.onHand), Number(body?.lowStockThreshold));
  if (!saved.ok) {
    return NextResponse.json({ error: "That count could not be saved." }, { status: 400, headers: { "X-Robots-Tag": "noindex, nofollow" } });
  }
  return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" } });
}
