import { NextResponse } from "next/server";
import { withDb } from "@/lib/db-error";
import { recordClick } from "@/lib/partner-store";
import { cookieDays } from "@/lib/partners";

async function click(request: Request) {
  const body = (await request.json().catch(() => null)) as { code?: string } | null;
  const code = await recordClick(body?.code ?? "");
  const response = NextResponse.json({ ok: Boolean(code) });
  if (code) {
    response.cookies.set("rpx_partner", code, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: cookieDays * 24 * 60 * 60,
    });
  }
  return response;
}

export const POST = withDb("account", click);
