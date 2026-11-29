import { NextResponse } from "next/server";
import { accountUnavailable, isDatabaseUnavailable } from "@/lib/db-error";
import { attachSession, createSession, hashToken } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { browserOrigin } from "@/lib/site-url";
import { applyUnappliedPoints } from "@/lib/verify-email";

export async function GET(request: Request) {
  const current = new URL(request.url);
  const token = current.searchParams.get("token")?.trim() ?? "";
  const origin = browserOrigin(request);
  try {
  return await verify(request, origin, token);
  } catch (error) {
    console.error(error);
    if (isDatabaseUnavailable(error)) {
      return NextResponse.redirect(`${origin}/account/verify/?status=db&message=${encodeURIComponent(accountUnavailable)}`);
    }
    throw error;
  }
}

async function verify(request: Request, origin: string, token: string) {
  if (!token) return NextResponse.redirect(`${origin}/account/verify/?status=invalid`);
  const record = await prisma.emailToken.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { user: true },
  });
  if (!record || record.usedAt) return NextResponse.redirect(`${origin}/account/verify/?status=invalid`);
  if (record.expiresAt.getTime() < Date.now()) {
    const email = encodeURIComponent(record.user.email ?? "");
    return NextResponse.redirect(`${origin}/account/verify/?status=expired&email=${email}`);
  }
  await prisma.$transaction([
    prisma.emailToken.update({ where: { id: record.id }, data: { usedAt: new Date() } }),
    prisma.user.update({ where: { id: record.userId }, data: { emailVerifiedAt: record.user.emailVerifiedAt ?? new Date() } }),
  ]);
  await applyUnappliedPoints(record.userId);
  const session = await createSession(record.userId);
  return attachSession(NextResponse.redirect(`${origin}/checkout/`), session);
}
