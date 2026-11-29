import type { Metadata } from "next";
import { SignupForm } from "@/components/signup-form";
import { googleConfigured } from "@/lib/google-oauth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Create account",
  robots: { index: false, follow: false },
};

export default async function SignupPage({ searchParams }: { searchParams: Promise<{ email?: string; next?: string }> }) {
  const params = await searchParams;
  return (
    <div className="mx-auto w-full min-w-0 max-w-xl px-4 py-10">
      <p className="font-mono text-xs tracking-[0.16em] text-[#48745e]">ACCOUNT</p>
      <h1 className="mt-2 text-4xl">Create an account</h1>
      <p className="mt-3 text-sm leading-relaxed text-[#4d6558]">The cart stays in this browser. After you verify the email link, you are signed in and returned to checkout.</p>
      <div className="mt-6">
        <SignupForm email={params.email} next={params.next} googleReady={googleConfigured()} />
      </div>
    </div>
  );
}
