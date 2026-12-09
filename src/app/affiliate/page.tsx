import type { Metadata } from "next";
import { AffiliatePortal } from "@/components/affiliate-portal";
import { getCurrentUser } from "@/lib/auth";
import { affiliatePortal, parseRange } from "@/lib/affiliate-store";
import Link from "next/link";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Affiliate sales",
  robots: { index: false, follow: false },
};

export default async function AffiliatePage({ searchParams }: { searchParams: Promise<{ range?: string; from?: string; to?: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect("/account/sign-in/?next=/affiliate/");
  const params = await searchParams;
  const range = parseRange(params);
  const data = await affiliatePortal(user.id, range);
  if (!data) {
    return (
      <div className="mx-auto w-full max-w-xl px-4 py-16 text-[#14342f]">
        <h1 className="text-3xl font-bold tracking-tight">Affiliate sales</h1>
        <p className="mt-3 text-base leading-relaxed text-[#3e574c]">This account is not attached to an affiliate yet. Sign up if you still need an account, then an admin can attach it from Affiliates.</p>
        <Link href="/partners/apply/" className="mt-6 inline-flex h-12 items-center rounded-full bg-[#14342f] px-5 font-bold text-white">Partner application</Link>
      </div>
    );
  }
  return (
    <AffiliatePortal base="/affiliate/" range={range.preset} data={data} />
  );
}
