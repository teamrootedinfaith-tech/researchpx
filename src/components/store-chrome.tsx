"use client";

import { AgeGate } from "@/components/age-gate";
import { CartSheet } from "@/components/cart-sheet";
import { EligibilityDialog } from "@/components/eligibility-dialog";
import { PromoBanner } from "@/components/promo-banner";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

function checkoutPath(pathname: string) {
  return pathname === "/checkout" || pathname.startsWith("/checkout/");
}

export function StoreChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? "/";
  const checkout = checkoutPath(pathname);
  if (checkout) {
    return (
      <>
        <main id="main" tabIndex={-1} className="flex-1 outline-none">
          {children}
        </main>
        <AgeGate />
        <EligibilityDialog />
      </>
    );
  }
  return (
    <>
      <div className="sticky top-0 z-40 bg-[#efeee9]">
        <PromoBanner />
        <SiteHeader />
      </div>
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
      <SiteFooter />
      <AgeGate />
      <EligibilityDialog />
      <CartSheet />
    </>
  );
}
