import type { Metadata } from "next";
import { MembershipScreen } from "@/app/account/_components/membership-page";

export const metadata: Metadata = {
  title: "Membership",
  robots: { index: false, follow: false },
};

export default function MembershipRoute() {
  return <MembershipScreen />;
}
