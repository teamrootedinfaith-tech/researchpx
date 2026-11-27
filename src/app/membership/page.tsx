import type { Metadata } from "next";
import { MembershipPlans } from "@/components/membership-plans";

export const metadata: Metadata = {
  title: "Membership",
  description: "ResearchPX Member, VIP, and Founder plans. Points, order discounts, and Founder Free Express 2-Day Shipping on every order. Orders of $200 or more include Free Express 2-Day Shipping. Research use only. 21+.",
  alternates: { canonical: "/membership/" },
};

export default function MembershipPage() {
  return <MembershipPlans />;
}
