import { NextResponse } from "next/server";
import { withDb } from "@/lib/db-error";
import { getCurrentUser } from "@/lib/auth";
import { normalizePhone, phoneError } from "@/lib/phone";
import { prisma } from "@/lib/db";
import { isResearcherType } from "@/lib/researcher";

async function saveProfile(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const body = (await request.json().catch(() => null)) as
    | {
        phone?: string;
        researcherType?: string;
        company?: string;
        ruo?: boolean;
        smsOptIn?: boolean;
        emailOptIn?: boolean;
      }
    | null;
  const message = phoneError(body?.phone ?? "");
  const phone = normalizePhone(body?.phone ?? "");
  if (!phone) return NextResponse.json({ error: message }, { status: 400 });
  const researcherType = body?.researcherType?.trim() ?? "";
  if (!isResearcherType(researcherType)) return NextResponse.json({ error: "Choose a researcher type." }, { status: 400 });
  if (body?.ruo !== true) return NextResponse.json({ error: "Confirm you are 21 or older and that this account is for research use only." }, { status: 400 });
  const taken = await prisma.user.findUnique({ where: { phone } });
  if (taken && taken.id !== user.id) return NextResponse.json({ error: "An account with that phone number already exists." }, { status: 409 });
  const now = new Date();
  const smsOptIn = body?.smsOptIn === true;
  const emailOptIn = body?.emailOptIn === true;
  await prisma.user.update({
    where: { id: user.id },
    data: {
      phone,
      researcherType,
      company: body?.company?.trim() ?? "",
      ruoAttestedAt: user.ruoAttestedAt ?? now,
      smsOptIn,
      smsOptInAt: smsOptIn ? now : null,
      emailOptIn,
      emailOptInAt: emailOptIn ? now : null,
    },
  });
  return NextResponse.json({ ok: true });
}

export const POST = withDb("account", saveProfile);
