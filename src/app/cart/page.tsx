import type { Metadata } from "next";
import { CartPage } from "@/components/cart-page";

export const metadata: Metadata = {
  title: "Your cart",
  description: "Review ResearchPX catalog items saved in this browser before signing in to check out.",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <CartPage />;
}
