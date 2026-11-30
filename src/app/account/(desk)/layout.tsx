import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AccountShell } from "@/app/account/_components/account-shell";
import { googleConfigured } from "@/lib/google-oauth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function AccountDeskLayout({ children }: { children: ReactNode }) {
  return <AccountShell googleReady={googleConfigured()}>{children}</AccountShell>;
}
