import type { Metadata } from "next";
import { MembershipPlans } from "@/components/membership-plans";
import { site } from "@/config";
import { membershipPrices } from "@/lib/membership";

export const metadata: Metadata = {
  title: "Membership",
  description: "ResearchPX Member, VIP, and Founder plans. Points, order discounts, and Founder free 2–3 Day Priority Shipping on every order. Orders of $200 or more include free 2–3 Day Priority Shipping. Research use only. 21+.",
  alternates: { canonical: "/membership/" },
};

export default function MembershipPage() {
  const offers = [
    ["VIP monthly", membershipPrices.vip.monthly, "month"],
    ["VIP annual", membershipPrices.vip.annual, "year"],
    ["Founder monthly", membershipPrices.founder.monthly, "month"],
    ["Founder annual", membershipPrices.founder.annual, "year"],
  ] as const;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "OfferCatalog",
    name: "ResearchPX membership",
    url: `${site.url}/membership/`,
    itemListElement: offers.map(([name, price, unit]) => ({
      "@type": "Offer",
      name,
      price: String(price),
      priceCurrency: "USD",
      url: `${site.url}/membership/`,
      description: unit === "month" ? "Billed every month" : "Billed once a year",
    })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <MembershipPlans />
    </>
  );
}
