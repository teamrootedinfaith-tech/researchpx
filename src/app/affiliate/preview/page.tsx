import type { Metadata } from "next";
import { AffiliatePortal, type PortalData } from "@/components/affiliate-portal";
import { notFound } from "next/navigation";

export const metadata: Metadata = {
  title: "Affiliate sales sample",
  robots: { index: false, follow: false },
};

function sample(): PortalData {
  const now = new Date();
  const days = Array.from({ length: 14 }, (_, index) => {
    const day = new Date(now.getTime() - (13 - index) * 24 * 60 * 60 * 1000);
    return { day: day.toISOString().slice(0, 10), cents: [0, 7500, 0, 12000, 0, 0, 4500, 0, 15500, 0, 6500, 0, 9000, 2000][index] ?? 0 };
  });
  return {
    sample: true,
    name: "Sample affiliate",
    status: "active",
    rateBps: null,
    codes: [
      { code: "SAMPLE1", link: "https://researchpx.com/?ref=SAMPLE1" },
      { code: "SAMPLE2", link: "https://researchpx.com/?ref=SAMPLE2" },
    ],
    summary: { paidOrders: 4, revenueCents: 57000, units: 7, commissionCents: null, excludedOrders: 1 },
    days,
    orders: [
      {
        date: days[12]?.day ?? now.toISOString(),
        orderNumber: "····1842",
        items: "PX 3-RT 10 mg × 1",
        subtotalCents: 7500,
        discountCents: 750,
        netCents: 6750,
        status: "paid",
        commissionCents: null,
      },
      {
        date: days[8]?.day ?? now.toISOString(),
        orderNumber: "····9021",
        items: "NAD+ 500 mg × 2",
        subtotalCents: 12000,
        discountCents: 1200,
        netCents: 10800,
        status: "refunded",
        commissionCents: null,
      },
    ],
  };
}

export default function AffiliatePreviewPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return <AffiliatePortal data={sample()} base="/affiliate/preview/" range="30" />;
}
