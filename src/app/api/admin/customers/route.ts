import { NextResponse } from "next/server";
import { denyUnlessAdmin } from "@/lib/admin";
import { listAdminCustomers } from "@/lib/admin-store";

export const dynamic = "force-dynamic";

export async function GET() {
  const denied = await denyUnlessAdmin();
  if (denied) return denied;
  const customers = await listAdminCustomers();
  return NextResponse.json({ customers }, { headers: { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" } });
}
