import { NextResponse } from "next/server";
import { withDb } from "@/lib/db-error";
import { prisma } from "@/lib/db";
import { browserOrigin } from "@/lib/site-url";
import { issueVerification } from "@/lib/verify-email";

async function resend(request: Request) {
  const body = (await request.json().catch(() => null)) as { email?: string } | null;
  const email = body?.email?.trim().toLowerCase() ?? "";
  if (!email) return NextResponse.json({ error: "Enter the account email." }, { status: 400 });
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return NextResponse.json({ ok: true, emailConfigured: false });
  if (user.emailVerifiedAt) return NextResponse.json({ error: "That email is already verified. Sign in." }, { status: 400 });
  const issued = await issueVerification(user.id, email, browserOrigin(request));
  if (!issued.ok) {
    return NextResponse.json({ error: issued.error, retryAfterSeconds: issued.retryAfterSeconds }, { status: issued.status });
  }
  return NextResponse.json({ ok: true, emailConfigured: issued.emailConfigured, verifyUrl: issued.verifyUrl });
}

export const POST = withDb("account", resend);
