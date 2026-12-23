import type { Metadata } from "next";
import { AffiliatePortal, type PortalData } from "@/components/affiliate-portal";
import { commissionDraftsForOrders } from "@/lib/partners";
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
  const counted = [0, 1, 2, 3].map((index) => ({
    id: `sample-${index}`,
    status: "paid",
    email: `buyer-${index}`,
    userId: `buyer-${index}`,
    merchandiseCents: index === 3 ? 10000 : 7500,
    promoCents: index === 3 ? 0 : 750,
    paymentDiscountCents: 0,
    productCostCents: index === 0 ? null : 2000,
  }));
  const ladder = commissionDraftsForOrders({
    orders: counted,
    partnerUserId: "sample-partner",
    partnerEmail: "sample-partner",
    shippingCostCents: 500,
    overrideBps: null,
    asCredit: false,
  });
  const fourth = ladder.rows.get("sample-3");
  const first = ladder.rows.get("sample-0");
  const commissionCents = counted.reduce((sum, _order, index) => sum + (ladder.rows.get(`sample-${index}`)?.displayCents ?? 0), 0);
  return {
    sample: true,
    name: "Sample affiliate",
    status: "active",
    codes: [
      { code: "SAMPLE1", link: "https://researchpx.com/?ref=SAMPLE1" },
      { code: "SAMPLE2", link: "https://researchpx.com/?ref=SAMPLE2" },
    ],
    summary: { paidOrders: 4, revenueCents: 57000, units: 7, commissionCents, excludedOrders: 1 },
    days,
    orders: [
      {
        date: days[12]?.day ?? now.toISOString(),
        orderNumber: "····1842",
        items: "PX 3-RT 10 mg × 1",
        subtotalCents: 10000,
        discountCents: 0,
        netCents: 10000,
        status: "paid",
        commissionCents: fourth?.displayCents ?? null,
        tooltip: fourth?.tooltip,
      },
      {
        date: days[8]?.day ?? now.toISOString(),
        orderNumber: "····9021",
        items: "NAD+ 500 mg × 1",
        subtotalCents: 7500,
        discountCents: 750,
        netCents: 6750,
        status: "paid",
        commissionCents: first?.displayCents ?? null,
        tooltip: first?.tooltip,
      },
    ],
  };
}

export default function AffiliatePreviewPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return <AffiliatePortal data={sample()} base="/affiliate/preview/" range="30" />;
}
