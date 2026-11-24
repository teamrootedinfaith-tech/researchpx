import type { Metadata } from "next";
import { CartPage } from "@/components/cart-page";

export const metadata: Metadata = {
  title: "Your bag",
  description: "Review ResearchPX catalog items saved in this browser. Payments are not live.",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <CartPage />;
}
