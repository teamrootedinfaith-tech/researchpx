import type { Metadata } from "next";
import { PartnerDashboard, deskTab } from "@/components/partner-dashboard";
import { getCurrentUser } from "@/lib/auth";
import { isRange, partnerView } from "@/lib/partner-store";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Partner desk",
  robots: { index: false, follow: false },
};

export default async function PartnerDeskPage({ searchParams }: { searchParams: Promise<{ tab?: string; range?: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect("/account/sign-in/?next=/partners/desk/");
  const params = await searchParams;
  const range = isRange(params.range ?? "") ? params.range! : "30";
  const view = await partnerView(user.id, range as "7" | "30" | "90" | "all");
  if (!view) redirect("/partners/apply/");
  return <PartnerDashboard view={view} base="/partners/desk/" tab={deskTab(params.tab)} />;
}
