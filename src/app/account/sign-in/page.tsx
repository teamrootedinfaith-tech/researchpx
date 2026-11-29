import type { Metadata } from "next";
import { SignInForm } from "@/components/sign-in-form";
import { googleConfigured } from "@/lib/google-oauth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false, follow: false },
};

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ next?: string; google?: string }> }) {
  const params = await searchParams;
  const googleNotice = params.google === "db"
    ? "Accounts are temporarily unavailable while we finish setting up. You can still check out as a guest."
    : params.google === "unverified"
    ? "Google did not confirm that email, so the account was not linked."
    : params.google === "failed"
      ? "Google sign-in did not finish. Try again."
      : params.google === "unconfigured"
        ? "Google sign-in is not configured."
        : "";
  return <SignInForm next={params.next} googleNotice={googleNotice} googleReady={googleConfigured()} />;
}
