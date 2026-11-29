import { NextResponse } from "next/server";
import { destroySession } from "@/lib/auth";
import { withDb } from "@/lib/db-error";

async function logout() {
  await destroySession();
  return NextResponse.json({ ok: true });
}

export const POST = withDb("account", logout);
