import type { Metadata } from "next";
import { FinishAccount } from "@/components/finish-account";

export const metadata: Metadata = {
  title: "Finish your account",
  robots: { index: false, follow: false },
};

export default async function FinishPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const params = await searchParams;
  return (
    <div className="mx-auto w-full min-w-0 max-w-xl px-4 py-10">
      <p className="font-mono text-xs tracking-[0.16em] text-[#48745e]">ACCOUNT</p>
      <h1 className="mt-2 text-4xl">Finish your account</h1>
      <p className="mt-3 text-sm leading-relaxed text-[#4d6558]">Phone, researcher type, and the research-use attestation are required before checkout. The cart stays in this browser.</p>
      <div className="mt-6">
        <FinishAccount next={params.next} />
      </div>
    </div>
  );
}
