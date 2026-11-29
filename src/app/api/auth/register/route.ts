import { NextResponse } from "next/server";
import { withDb } from "@/lib/db-error";
import { hashPassword } from "@/lib/auth";
import { normalizePhone, phoneError } from "@/lib/phone";
import { prisma } from "@/lib/db";
import { isResearcherType } from "@/lib/researcher";
import { browserOrigin } from "@/lib/site-url";
import { issueVerification } from "@/lib/verify-email";

async function register(request: Request) {
  const body = (await request.json().catch(() => null)) as
    | {
        firstName?: string;
        lastName?: string;
        researcherType?: string;
        company?: string;
        email?: string;
        phone?: string;
        password?: string;
        ruo?: boolean;
        smsOptIn?: boolean;
        emailOptIn?: boolean;
      }
    | null;
  const firstName = body?.firstName?.trim() ?? "";
  const lastName = body?.lastName?.trim() ?? "";
  const researcherType = body?.researcherType?.trim() ?? "";
  const company = body?.company?.trim() ?? "";
  const email = body?.email?.trim().toLowerCase() ?? "";
  const phone = normalizePhone(body?.phone ?? "");
  const password = body?.password ?? "";
  if (!firstName || !lastName) return NextResponse.json({ error: "Enter your first and last name." }, { status: 400 });
  if (!isResearcherType(researcherType)) return NextResponse.json({ error: "Choose a researcher type." }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  if (!phone) return NextResponse.json({ error: phoneError(body?.phone ?? ""), code: "INVALID_PHONE" }, { status: 400 });
  if (password.length < 8) return NextResponse.json({ error: "Use at least 8 characters.", code: "WEAK_PASSWORD" }, { status: 400 });
  if (body?.ruo !== true) return NextResponse.json({ error: "Confirm you are 21 or older and that this account is for research use only.", code: "MISSING_ATTESTATION" }, { status: 400 });

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json(
      { error: "An account with that email already exists. Sign in, or reset the password from the sign-in page.", code: "EMAIL_IN_USE" },
      { status: 409 },
    );
  }
  const phoneTaken = await prisma.user.findUnique({ where: { phone } });
  if (phoneTaken) return NextResponse.json({ error: "An account with that phone number already exists." }, { status: 409 });

  const now = new Date();
  const smsOptIn = body?.smsOptIn === true;
  const emailOptIn = body?.emailOptIn === true;
  const user = await prisma.user.create({
    data: {
      email,
      phone,
      firstName,
      lastName,
      name: `${firstName} ${lastName}`,
      researcherType,
      company,
      passwordHash: await hashPassword(password),
      ruoAttestedAt: now,
      smsOptIn,
      smsOptInAt: smsOptIn ? now : null,
      emailOptIn,
      emailOptInAt: emailOptIn ? now : null,
    },
  });
  await prisma.order.updateMany({ where: { email, userId: null }, data: { userId: user.id } });
  const issued = await issueVerification(user.id, email, browserOrigin(request));
  if (!issued.ok) return NextResponse.json({ error: issued.error, retryAfterSeconds: issued.retryAfterSeconds }, { status: issued.status });
  return NextResponse.json({
    ok: true,
    email,
    emailConfigured: issued.emailConfigured,
    verifyUrl: issued.verifyUrl,
  });
}

export const POST = withDb("account", register);
