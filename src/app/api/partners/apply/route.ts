import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { withDb } from "@/lib/db-error";
import { createPartner } from "@/lib/partner-store";

async function apply(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in before applying." }, { status: 401 });
  const body = (await request.json().catch(() => null)) as
    | { name?: string; code?: string; tiktok?: string; instagram?: string; referredBy?: string }
    | null;
  const result = await createPartner({
    userId: user.id,
    displayName: body?.name ?? "",
    code: body?.code ?? "",
    tiktok: body?.tiktok ?? "",
    instagram: body?.instagram ?? "",
    referredByCode: body?.referredBy ?? "",
  });
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });
  return NextResponse.json({ ok: true });
}

export const POST = withDb("account", apply);
