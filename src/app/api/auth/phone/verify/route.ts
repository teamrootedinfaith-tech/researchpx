import { NextResponse } from "next/server";
import { withDb } from "@/lib/db-error";
import { codesMatch, createSession, normalizePhone } from "@/lib/auth";
import { prisma } from "@/lib/db";

async function verifyPhone(request: Request) {
  const body = (await request.json().catch(() => null)) as { phone?: string; code?: string } | null;
  const phone = normalizePhone(body?.phone ?? "");
  const code = (body?.code ?? "").replace(/\D/g, "");
  if (!phone || code.length !== 6) {
    return NextResponse.json({ error: "Enter the 6-digit code." }, { status: 400 });
  }
  const record = await prisma.phoneCode.findFirst({
    where: { phone, expiresAt: { gt: new Date() } },
    orderBy: { createdAt: "desc" },
  });
  if (!record || !codesMatch(code, record.codeHash)) {
    return NextResponse.json({ error: "That code is not valid." }, { status: 401 });
  }
  let user = await prisma.user.findUnique({ where: { phone } });
  if (!user) user = await prisma.user.create({ data: { phone } });
  await prisma.phoneCode.deleteMany({ where: { phone } });
  await createSession(user.id);
  return NextResponse.json({ ok: true });
}

export const POST = withDb("account", verifyPhone);
