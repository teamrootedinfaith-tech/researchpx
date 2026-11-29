import { NextResponse } from "next/server";
import { denyUnlessAdmin } from "@/lib/admin";
import { adminNotFound } from "@/lib/admin-http";
import { getAdminCustomer } from "@/lib/admin-store";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, context: { params: Promise<{ email: string }> }) {
  const denied = await denyUnlessAdmin();
  if (denied) return denied;
  const { email } = await context.params;
  let decoded = email;
  try {
    decoded = decodeURIComponent(email);
  } catch {
    decoded = email;
  }
  const customer = await getAdminCustomer(decoded);
  if (!customer) return adminNotFound();
  return NextResponse.json(customer, { headers: { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" } });
}
