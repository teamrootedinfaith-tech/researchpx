import type { Metadata } from "next";
import { PartnerApplyForm } from "@/components/partner-apply-form";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import Link from "next/link";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Apply to the partner program",
  robots: { index: false, follow: false },
};

export default async function PartnerApplyPage() {
  let user: Awaited<ReturnType<typeof getCurrentUser>> = null;
  let existing = false;
  try {
    user = await getCurrentUser();
    if (user) existing = Boolean(await prisma.partner.findUnique({ where: { userId: user.id } }));
  } catch {
    user = null;
  }
  return (
    <div className="bg-[#f6f7f5]">
      <div className="mx-auto w-full max-w-[640px] px-5 py-12">
        <h1 className="text-4xl font-bold tracking-tight">Apply</h1>
        <p className="mt-3 text-sm leading-relaxed text-[#3e574c]">Sign in with an existing account. Your code is active immediately. Buyers get an extra 10% off their entire order, on top of Buy 1, Get 3 Free. You earn 20% on every referred order, and 25% for life at 15 buyers.</p>
        {!user ? (
          <p className="mt-6 rounded-2xl bg-white p-5 shadow-sm">
            <Link href="/account/sign-in/?next=/partners/apply/" className="font-semibold underline">Sign in</Link> to choose a code.
          </p>
        ) : existing ? (
          <p className="mt-6 rounded-2xl bg-white p-5 shadow-sm">This account already has a partner profile. <Link href="/partners/desk/" className="font-semibold underline">Open the desk</Link>.</p>
        ) : (
          <PartnerApplyForm defaultName={user.name || `${user.firstName} ${user.lastName}`.trim()} />
        )}
      </div>
    </div>
  );
}
