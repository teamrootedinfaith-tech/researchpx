import { NextResponse } from "next/server";

function siteOrigin() {
  return process.env.NEXT_PUBLIC_SITE_URL || "http://127.0.0.1:4317";
}

export async function GET() {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const secret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !secret) {
    return NextResponse.json(
      { error: "Google sign-in needs GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET." },
      { status: 501 },
    );
  }
  const redirect = `${siteOrigin()}/api/auth/google/callback/`;
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.searchParams.set("client_id", clientId);
  url.searchParams.set("redirect_uri", redirect);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", "openid email profile");
  url.searchParams.set("prompt", "select_account");
  return NextResponse.redirect(url);
}
