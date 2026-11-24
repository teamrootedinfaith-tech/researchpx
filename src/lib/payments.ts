import { site } from "@/config";

/**
 * Payment adapter for a future processor.
 *
 * This static site must not collect card numbers. When payments go live:
 * 1. Set site.paymentsLive only after a hosted checkout session exists.
 * 2. Replace createCheckoutSession so it returns that session URL.
 * 3. Call it from a small server or edge function — do not put secret keys in this repo.
 * 4. Keep the OrderDraft shape. A processor maps `lines` to its own line items.
 */
export type OrderLine = {
  sku: string;
  name: string;
  size: string;
  pack: string;
  unitPrice: number;
  quantity: number;
};

export type OrderDraft = {
  id: string;
  createdAt: string;
  status: "draft_unpaid";
  currency: "USD";
  buyer: {
    fullName: string;
    email: string;
    organization: string;
    phone: string;
    address1: string;
    address2: string;
    city: string;
    region: string;
    postalCode: string;
    country: string;
  };
  attestation: {
    adult: true;
    laboratoryResearchOnly: true;
  };
  lines: OrderLine[];
  subtotal: number;
  shipping: null;
  tax: null;
  payment: {
    provider: null;
    status: "not_connected";
  };
};

export type CheckoutSession =
  | { ok: false; reason: "not_connected" }
  | { ok: true; url: string };

export function createCheckoutSession(draft: OrderDraft): CheckoutSession {
  void draft;
  if (!site.paymentsLive) return { ok: false, reason: "not_connected" };
  return { ok: false, reason: "not_connected" };
}

export function createOrderId(now = new Date()) {
  const day = now.toISOString().slice(0, 10).replace(/-/g, "");
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `RPX-${day}-${suffix}`;
}
