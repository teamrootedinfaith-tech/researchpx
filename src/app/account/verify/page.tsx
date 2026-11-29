import type { Metadata } from "next";
import { VerifyStatus } from "@/components/verify-status";

export const metadata: Metadata = {
  title: "Verify email",
  robots: { index: false, follow: false },
};

export default async function VerifyPage({ searchParams }: { searchParams: Promise<{ status?: string; email?: string }> }) {
  const params = await searchParams;
  return <VerifyStatus status={params.status} email={params.email} />;
}