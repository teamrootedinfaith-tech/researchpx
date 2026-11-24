"use client";

import { useCart } from "@/components/cart-provider";

export function EligibilityReset() {
  const { eligible, resetEligibility } = useCart();
  if (!eligible) return null;
  return (
    <button type="button" className="text-sm underline underline-offset-4" onClick={resetEligibility}>
      Reset age confirmation
    </button>
  );
}
