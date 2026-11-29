import { NextResponse } from "next/server";
import { beginGoogleOAuth, googleConfigured, googleMockEnabled } from "@/lib/google-oauth";
import { browserOrigin } from "@/lib/site-url";

export async function GET(request: Request) {
  if (!googleConfigured()) {
    return NextResponse.json({ error: "Google sign-in is not configured." }, { status: 501 });
  }
  const current = new URL(request.url);
  const origin = browserOrigin(request);
  const { state, challenge } = await beginGoogleOAuth(current.searchParams.get("next"));
  if (googleMockEnabled()) {
    return NextResponse.redirect(`${origin}/api/auth/google/callback/?code=mock&state=${encodeURIComponent(state)}`);
  }
  const redirectUri = `${origin}/api/auth/google/callback/`;
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.searchParams.set("client_id", process.env.GOOGLE_CLIENT_ID!);
  url.searchParams.set("redirect_uri", redirectUri);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", "openid email profile");
  url.searchParams.set("prompt", "select_account");
  url.searchParams.set("state", state);
  url.searchParams.set("code_challenge", challenge);
  url.searchParams.set("code_challenge_method", "S256");
  return NextResponse.redirect(url);
}
