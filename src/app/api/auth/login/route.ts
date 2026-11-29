import { NextResponse } from "next/server";
import { checkPassword, createSession } from "@/lib/auth";
import { withDb } from "@/lib/db-error";
import { prisma } from "@/lib/db";

async function login(request: Request) {
  const body = (await request.json().catch(() => null)) as { email?: string; password?: string } | null;
  const email = body?.email?.trim().toLowerCase() ?? "";
  const password = body?.password ?? "";
  if (!email || !password) {
    return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
  }
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user?.passwordHash || !(await checkPassword(password, user.passwordHash))) {
    return NextResponse.json({ error: "That email and password do not match." }, { status: 401 });
  }
  await createSession(user.id);
  return NextResponse.json({ ok: true });
}

export const POST = withDb("account", login);
