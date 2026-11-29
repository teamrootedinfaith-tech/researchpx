import { NextResponse } from "next/server";
import { accountUnavailable, isDatabaseUnavailable } from "@/lib/db-error";
import { attachSession, createSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { googleMockEnabled, mockGoogleProfile, readGoogleOAuth } from "@/lib/google-oauth";
import { isProfileComplete } from "@/lib/profile";
import { browserOrigin } from "@/lib/site-url";

type GoogleProfile = {
  sub?: string;
  email?: string;
  email_verified?: boolean;
  verified_email?: boolean;
  name?: string;
  given_name?: string;
  family_name?: string;
};

function fail(origin: string, next: string, reason: string) {
  return NextResponse.redirect(`${origin}/account/sign-in/?next=${encodeURIComponent(next)}&google=${reason}`);
}

export async function GET(request: Request) {
  const origin = browserOrigin(request);
  try {
    return await finish(request, origin);
  } catch (error) {
    console.error(error);
    if (isDatabaseUnavailable(error)) {
      return NextResponse.redirect(`${origin}/account/sign-in/?google=db&message=${encodeURIComponent(accountUnavailable)}`);
    }
    throw error;
  }
}

async function finish(request: Request, origin: string) {
  const current = new URL(request.url);
  const oauth = await readGoogleOAuth(current.searchParams.get("state"));
  const next = oauth?.next || "/checkout/";
  if (!oauth) return fail(origin, "/checkout/", "failed");

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const secret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !secret) return fail(origin, next, "unconfigured");

  let profile: GoogleProfile;
  if (googleMockEnabled() && current.searchParams.get("code") === "mock") {
    profile = mockGoogleProfile;
  } else {
    const code = current.searchParams.get("code");
    if (!code) return fail(origin, next, "failed");
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: secret,
        redirect_uri: `${origin}/api/auth/google/callback/`,
        grant_type: "authorization_code",
        code_verifier: oauth.verifier,
      }),
    });
    if (!tokenResponse.ok) return fail(origin, next, "failed");
    const token = (await tokenResponse.json()) as { access_token?: string };
    if (!token.access_token) return fail(origin, next, "failed");
    const profileResponse = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
      headers: { Authorization: `Bearer ${token.access_token}` },
    });
    if (!profileResponse.ok) return fail(origin, next, "failed");
    profile = (await profileResponse.json()) as GoogleProfile;
  }

  const emailVerified = profile.email_verified === true || profile.verified_email === true;
  const email = profile.email?.toLowerCase() ?? "";
  if (!profile.sub || !email || !emailVerified) return fail(origin, next, "unverified");

  const bySub = await prisma.user.findUnique({ where: { googleSub: profile.sub } });
  const byEmail = await prisma.user.findUnique({ where: { email } });
  if (bySub && byEmail && bySub.id !== byEmail.id) return fail(origin, next, "failed");

  let user = bySub ?? byEmail;
  const firstName = profile.given_name || (profile.name || "").trim().split(/\s+/)[0] || "";
  const lastName = profile.family_name || (profile.name || "").trim().split(/\s+/).slice(1).join(" ");
  if (!user) {
    user = await prisma.user.create({
      data: {
        email,
        name: profile.name || `${firstName} ${lastName}`.trim(),
        firstName,
        lastName,
        googleSub: profile.sub,
        emailVerifiedAt: new Date(),
      },
    });
  } else {
    user = await prisma.user.update({
      where: { id: user.id },
      data: {
        googleSub: profile.sub,
        emailVerifiedAt: user.emailVerifiedAt ?? new Date(),
        name: user.name || profile.name || undefined,
        firstName: user.firstName || firstName,
        lastName: user.lastName || lastName,
      },
    });
  }

  const session = await createSession(user.id);
  const destination = isProfileComplete(user) ? next : `/account/finish/?next=${encodeURIComponent(next)}`;
  return attachSession(NextResponse.redirect(`${origin}${destination}`), session);
}
