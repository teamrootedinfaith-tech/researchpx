import type { Metadata } from "next";
import { CheckEmail } from "@/components/check-email";

export const metadata: Metadata = {
  title: "Check your email",
  robots: { index: false, follow: false },
};

export default async function CheckEmailPage({ searchParams }: { searchParams: Promise<{ email?: string }> }) {
  const params = await searchParams;
  return <CheckEmail email={params.email ?? ""} />;
}
