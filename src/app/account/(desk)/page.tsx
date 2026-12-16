import type { Metadata } from "next";
import { Overview } from "@/app/account/_components/overview";

export const metadata: Metadata = {
  title: "Account",
  description: "ResearchPX researcher account and orders. Certificates are available on request.",
  robots: { index: false, follow: false },
};

export default function AccountOverviewPage() {
  return <Overview />;
}
