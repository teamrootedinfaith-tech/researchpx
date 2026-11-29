import { NextResponse } from "next/server";
import { withDb } from "@/lib/db-error";
import { hashCode, newPhoneCode, normalizePhone, sendSms } from "@/lib/auth";
import { prisma } from "@/lib/db";

async function startPhone(request: Request) {
  const body = (await request.json().catch(() => null)) as { phone?: string } | null;
  const phone = normalizePhone(body?.phone ?? "");
  if (!phone) return NextResponse.json({ error: "Enter a valid mobile number." }, { status: 400 });

  const since = new Date(Date.now() - 10 * 60 * 1000);
  const recent = await prisma.phoneCode.count({ where: { phone, createdAt: { gt: since } } });
  if (recent >= 5) {
    return NextResponse.json({ error: "Too many codes. Wait a few minutes and try again." }, { status: 429 });
  }

  const code = newPhoneCode();
  await prisma.phoneCode.create({
    data: {
      phone,
      codeHash: hashCode(code),
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    },
  });

  const sms = await sendSms(phone, `ResearchPX code ${code}. Expires in 10 minutes.`);
  if (sms.sent) return NextResponse.json({ ok: true, delivered: true });
  if (sms.error) return NextResponse.json({ error: sms.error }, { status: 502 });
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json(
      { error: "SMS is not configured. Set the Twilio environment variables." },
      { status: 503 },
    );
  }
  return NextResponse.json({
    ok: true,
    delivered: false,
    devCode: code,
    notice: "SMS is not configured. This development code is shown only outside production.",
  });
}

export const POST = withDb("account", startPhone);
