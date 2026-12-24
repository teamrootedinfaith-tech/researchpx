import { NextResponse } from "next/server";

export function adminNotFound() {
  return new NextResponse("Not Found", {
    status: 404,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "X-Robots-Tag": "noindex, nofollow",
      "Cache-Control": "private, no-store",
    },
  });
}

export const orderStatusFilters = ["all", "pending_zelle", "pending_card", "pending_bank", "pending_crypto", "paid", "payment_failed"] as const;
export type OrderStatusFilter = (typeof orderStatusFilters)[number];

export function parseOrderStatus(value: string | undefined): OrderStatusFilter {
  if (value && (orderStatusFilters as readonly string[]).includes(value)) return value as OrderStatusFilter;
  return "all";
}

export const adminPageSize = 50;
