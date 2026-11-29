import { NextResponse } from "next/server";
import { createSession } from "@/lib/auth";
import { prisma } from "@/lib/db";

function siteOrigin() {
  return process.env.NEXT_PUBLIC_SITE_URL || "http://127.0.0.1:4317";
}

export async function GET(request: Request) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const secret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !secret) {
    return NextResponse.redirect(`${siteOrigin()}/checkout/?google=unconfigured`);
  }
  const code = new URL(request.url).searchParams.get("code");
  if (!code) return NextResponse.redirect(`${siteOrigin()}/checkout/?google=failed`);

  const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: secret,
      redirect_uri: `${siteOrigin()}/api/auth/google/callback/`,
      grant_type: "authorization_code",
    }),
  });
  if (!tokenResponse.ok) return NextResponse.redirect(`${siteOrigin()}/checkout/?google=failed`);
  const token = (await tokenResponse.json()) as { access_token?: string };
  const profileResponse = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
    headers: { Authorization: `Bearer ${token.access_token}` },
  });
  if (!profileResponse.ok) return NextResponse.redirect(`${siteOrigin()}/checkout/?google=failed`);
  const profile = (await profileResponse.json()) as { id?: string; email?: string; name?: string };
  if (!profile.id || !profile.email) return NextResponse.redirect(`${siteOrigin()}/checkout/?google=failed`);

  const email = profile.email.toLowerCase();
  let user = await prisma.user.findUnique({ where: { googleSub: profile.id } });
  if (!user) {
    user = await prisma.user.findUnique({ where: { email } });
    if (user) {
      user = await prisma.user.update({ where: { id: user.id }, data: { googleSub: profile.id, name: user.name || profile.name } });
    } else {
      const parts = (profile.name || "").trim().split(/\s+/);
      user = await prisma.user.create({
        data: {
          email,
          name: profile.name,
          firstName: parts[0] || "",
          lastName: parts.slice(1).join(" "),
          googleSub: profile.id,
          emailVerifiedAt: new Date(),
        },
      });
    }
  }
  await createSession(user.id);
  return NextResponse.redirect(`${siteOrigin()}/checkout/`);
}
