import type { Metadata } from "next";
import { OrderDetail } from "@/app/account/_components/order-detail";

export const metadata: Metadata = {
  title: "Order",
  robots: { index: false, follow: false },
};

export default function OrderRoute() {
  return <OrderDetail />;
}
