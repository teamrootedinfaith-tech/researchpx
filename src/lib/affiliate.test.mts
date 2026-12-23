import assert from "node:assert/strict";
import { test } from "node:test";
import {
  codeBreakdown,
  maskOrderNumber,
  owedCents,
  portalRow,
  portalRowIsPrivate,
  scopedUserId,
  summarize,
  type AffiliateOrder,
} from "./affiliate.ts";
import { commissionDraftsForOrders, commissionForOrder, paidProductCents } from "./partners.ts";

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
  const totals = summarize([
    { ...order("paid", 8000), commissionCents: 3350 },
    { ...order("refunded", 9000), commissionCents: null },
    { ...order("pending_bank", 7000), commissionCents: null },
  ]);
  assert.equal(totals.paidOrders, 1);
  assert.equal(totals.revenueCents, 8000);
  assert.equal(totals.units, 2);
  assert.equal(totals.excludedOrders, 1);
  assert.equal(totals.commissionCents, 3350);
});

test("a missing profit makes the commission total unknown", () => {
  const totals = summarize([
    { ...order("paid", 8000), commissionCents: null },
    { ...order("paid", 2000), commissionCents: 400 },
  ]);
  assert.equal(totals.commissionCents, null);
  assert.equal(owedCents(null, 0), null);
});

test("the affiliate row hides customer details and masks the order number", () => {
  const row = portalRow({ ...order("paid"), commissionCents: 1600 });
  assert.equal(row.orderNumber, "····4567");
  assert.equal(maskOrderNumber("AB"), "····AB");
  assert.equal(row.commissionCents, 1600);
  assert.equal(portalRowIsPrivate(row), true);
  assert.equal("email" in row, false);
});

test("affiliate commission equals the partner-desk commission for the same orders", () => {
  const buyers = ["buyer-1", "buyer-2", "buyer-3", "buyer-4"];
  const orders = buyers.map((email, index) => ({
    id: `order-${index + 1}`,
    status: "paid",
    email,
    userId: email,
    merchandiseCents: 10000,
    promoCents: 0,
    paymentDiscountCents: 0,
    productCostCents: index === 0 ? null : 2000,
  }));
  const ladder = commissionDraftsForOrders({
    orders,
    partnerUserId: "partner",
    partnerEmail: "partner-account",
    shippingCostCents: 500,
    overrideBps: null,
    asCredit: false,
  });
  const missing = commissionForOrder({
    orderIndex: 1,
    qualifiedCustomers: 1,
    discountedSubtotalCents: paidProductCents(orders[0]),
    productCostCents: null,
    shippingCostCents: 500,
  });
  assert.equal(ladder.rows.get("order-1")?.draft?.amountCents, missing.amountCents);
  assert.equal(ladder.rows.get("order-1")?.displayCents, missing.amountCents);
  for (let index = 1; index < orders.length; index += 1) {
    const order = orders[index];
    const desk = commissionForOrder({
      orderIndex: index + 1,
      qualifiedCustomers: index + 1,
      discountedSubtotalCents: paidProductCents(order),
      productCostCents: order.productCostCents,
      shippingCostCents: 500,
    });
    const shown = ladder.rows.get(order.id);
    assert.equal(shown?.draft?.amountCents, desk.amountCents);
    assert.equal(shown?.displayCents, desk.amountCents);
  }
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
