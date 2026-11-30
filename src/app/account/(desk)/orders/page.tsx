import type { Metadata } from "next";
import { OrdersScreen } from "@/app/account/_components/orders-page";

export const metadata: Metadata = {
  title: "Orders",
  robots: { index: false, follow: false },
};

export default function OrdersRoute() {
  return <OrdersScreen />;
}
