import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Reset password",
  robots: { index: false, follow: false },
};

export default function ResetPage() {
  return (
    <div className="mx-auto w-full max-w-xl px-4 py-10">
      <h1 className="text-4xl">Reset password</h1>
      <p className="mt-3 text-sm leading-relaxed text-[#4d6558]">
        Password reset email is not configured yet. Sign in if you remember the password. If you used Google, continue with Google on the sign-in page.
      </p>
      <p className="mt-4 text-sm">
        <Link href="/account/sign-in/" className="underline">Sign in</Link>
      </p>
    </div>
  );
}
