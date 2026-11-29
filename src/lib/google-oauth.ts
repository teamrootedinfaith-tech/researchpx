import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { safeNextPath } from "@/lib/site-url";

const STATE = "rpx_oauth_state";
const VERIFIER = "rpx_oauth_verifier";
const NEXT = "rpx_oauth_next";

export function googleConfigured() {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
}

/** Local tests only. Never set this on Vercel or production. */
export function googleMockEnabled() {
  return process.env.GOOGLE_OAUTH_MOCK === "1" && googleConfigured();
}

function base64url(value: Buffer) {
  return value.toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function cookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 600,
  };
}

export async function beginGoogleOAuth(nextPath: string | null) {
  const state = base64url(randomBytes(16));
  const verifier = base64url(randomBytes(32));
  const challenge = base64url(createHash("sha256").update(verifier).digest());
  const next = safeNextPath(nextPath, "/checkout/");
  const jar = await cookies();
  jar.set(STATE, state, cookieOptions());
  jar.set(VERIFIER, verifier, cookieOptions());
  jar.set(NEXT, next, cookieOptions());
  return { state, challenge, next };
}

export async function readGoogleOAuth(state: string | null) {
  const jar = await cookies();
  const saved = jar.get(STATE)?.value;
  const verifier = jar.get(VERIFIER)?.value;
  const next = safeNextPath(jar.get(NEXT)?.value, "/checkout/");
  jar.delete(STATE);
  jar.delete(VERIFIER);
  jar.delete(NEXT);
  if (!state || !saved || state !== saved || !verifier) return null;
  return { verifier, next };
}

export const mockGoogleProfile = {
  sub: "mock-google-user",
  email: "google.researcher@example.com",
  email_verified: true,
  given_name: "Grace",
  family_name: "Hopper",
};
