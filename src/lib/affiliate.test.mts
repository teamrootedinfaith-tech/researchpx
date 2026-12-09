import assert from "node:assert/strict";
import { test } from "node:test";
import {
  codeBreakdown,
  commissionCents,
  maskOrderNumber,
  owedCents,
  portalRow,
  portalRowIsPrivate,
  rateIsSet,
  scopedUserId,
  summarize,
  type AffiliateOrder,
} from "./affiliate.ts";

function order(status: string, net = 10000): AffiliateOrder {
  return {
    id: "ord",
    number: "RPX-10004567",
    status,
    createdAt: new Date("2026-12-01T12:00:00Z"),
    code: "LABPARTNER",
    merchandiseCents: net,
    promoCents: 0,
    subscribeCents: 0,
    membershipCents: 0,
    paymentDiscountCents: 0,
    lines: [{ sku: "px", name: "PX 3-RT", size: "10 mg", quantity: 2, unitCents: net / 2 }],
  };
}

test("only paid orders count, and a refund is excluded", () => {
  const totals = summarize([order("paid", 8000), order("refunded", 9000), order("pending_bank", 7000)], 1000);
  assert.equal(totals.paidOrders, 1);
  assert.equal(totals.revenueCents, 8000);
  assert.equal(totals.units, 2);
  assert.equal(totals.excludedOrders, 1);
  assert.equal(totals.commissionCents, 800);
});

test("an empty commission rate stays unset", () => {
  assert.equal(rateIsSet(null), false);
  assert.equal(rateIsSet(0), false);
  assert.equal(commissionCents(8000, null), null);
  assert.equal(commissionCents(8000, 0), null);
  assert.equal(owedCents(null, 0), null);
});

test("the affiliate row hides customer details and masks the order number", () => {
  const row = portalRow(order("paid"), null);
  assert.equal(row.orderNumber, "····4567");
  assert.equal(maskOrderNumber("AB"), "····AB");
  assert.equal(row.commissionCents, null);
  assert.equal(portalRowIsPrivate(row), true);
  assert.equal("email" in row, false);
});

test("an affiliate cannot select another affiliate", () => {
  assert.deepEqual(scopedUserId(null, "a"), { ok: false, status: 401 });
  assert.deepEqual(scopedUserId("a", "b"), { ok: false, status: 404 });
  assert.deepEqual(scopedUserId("a", "a"), { ok: true, userId: "a" });
  assert.deepEqual(scopedUserId("a", null), { ok: true, userId: "a" });
});

test("codes group paid sales only", () => {
  const rows = codeBreakdown([order("paid", 5000), { ...order("cancelled", 9000), code: "OTHER" }]);
  assert.equal(rows.length, 1);
  assert.equal(rows[0]?.code, "LABPARTNER");
  assert.equal(rows[0]?.revenueCents, 5000);
});
