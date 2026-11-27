import type { Metadata } from "next";
import { MembershipPlans } from "@/components/membership-plans";

export const metadata: Metadata = {
  title: "Membership",
  description: "ResearchPX Member, VIP, and Founder plans. Points, order discounts, and Founder free 2-day shipping. Research use only. 21+.",
  alternates: { canonical: "/membership/" },
};

export default function MembershipPage() {
  return <MembershipPlans />;
}
