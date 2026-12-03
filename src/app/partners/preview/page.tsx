import type { Metadata } from "next";
import { PartnerDashboard, deskTab } from "@/components/partner-dashboard";
import { isRange, previewView } from "@/lib/partner-store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Partner desk preview",
  robots: { index: false, follow: false },
};

export default async function PartnerPreviewPage({ searchParams }: { searchParams: Promise<{ tab?: string; range?: string }> }) {
  const params = await searchParams;
  const range = isRange(params.range ?? "") ? params.range! : "30";
  return <PartnerDashboard view={previewView(range as "7" | "30" | "90" | "all")} base="/partners/preview/" tab={deskTab(params.tab)} />;
}
