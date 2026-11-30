import type { Metadata } from "next";
import { SubscriptionsScreen } from "@/app/account/_components/subscriptions-page";

export const metadata: Metadata = {
  title: "Subscriptions",
  robots: { index: false, follow: false },
};

export default function SubscriptionsRoute() {
  return <SubscriptionsScreen />;
}
