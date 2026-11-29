import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { withDb } from "@/lib/db-error";

async function restock(request: Request) {
  const body = (await request.json().catch(() => null)) as { email?: string } | null;
  const email = body?.email?.trim().toLowerCase() ?? "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }
  await prisma.restockNote.upsert({
    where: { email },
    update: {},
    create: { email },
  });
  return NextResponse.json({ ok: true });
}

export const POST = withDb("account", restock);
