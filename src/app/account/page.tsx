import type { Metadata } from "next";
import { AccountView } from "@/components/account-view";
import { googleConfigured } from "@/lib/google-oauth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Account",
  description: "ResearchPX researcher account, orders, and posted certificates.",
  robots: { index: false, follow: false },
};

export default function AccountPage() {
  return <AccountView googleReady={googleConfigured()} />;
}
