import assert from "node:assert/strict";
import { test } from "node:test";
import { applyPromo } from "./commerce.ts";
import {
  codeProblem,
  approvalStatus,
  attributePartner,
  bestDiscount,
  commissionForOrder,
  discountedProductSubtotal,
  estimatePartnerEarnings,
  isSelfReferral,
  medianPrice,
  normalizeCode,
  orderProfitCents,
  reverseFor,
} from "./partners.ts";

const day = 24 * 60 * 60 * 1000;

test("profit on the first three orders floors at zero", () => {
  const negative = orderProfitCents({ discountedSubtotalCents: 1000, productCostCents: 900, shippingCostCents: 200 });
  assert.equal(negative.pending, false);
  assert.equal(negative.profitCents, 0);
  const positive = commissionForOrder({
    orderIndex: 1,
    qualifiedCustomers: 1,
    discountedSubtotalCents: 10000,
    productCostCents: 2000,
    shippingCostCents: 500,
  });
  assert.equal(positive.kind, "profit");
  assert.equal(positive.status, "accruing");
  assert.equal(positive.amountCents, 7200);
  const third = commissionForOrder({
    orderIndex: 3,
    qualifiedCustomers: 20,
    discountedSubtotalCents: 10000,
    productCostCents: 2000,
    shippingCostCents: 500,
  });
  assert.equal(third.kind, "profit");
});

test("a missing product cost or shipping cost stays pending review", () => {
  const missingCost = commissionForOrder({
    orderIndex: 2,
    qualifiedCustomers: 1,
    discountedSubtotalCents: 5000,
    productCostCents: null,
    shippingCostCents: 800,
  });
  assert.equal(missingCost.status, "pending_review");
  assert.equal(missingCost.amountCents, 0);
  const missingShip = commissionForOrder({
    orderIndex: 2,
    qualifiedCustomers: 1,
    discountedSubtotalCents: 5000,
    productCostCents: 1000,
    shippingCostCents: null,
  });
  assert.equal(missingShip.status, "pending_review");
  assert.equal(missingShip.note, "missing_shipping_cost");
  const later = commissionForOrder({
    orderIndex: 4,
    qualifiedCustomers: 4,
    discountedSubtotalCents: 5000,
    productCostCents: null,
    shippingCostCents: null,
  });
  assert.equal(later.status, "pending_review");
  assert.equal(later.kind, "percent");
  assert.equal(later.amountCents, 1000);
});

test("the fourth order pays 20 percent and the rate is 25 percent after 15 customers", () => {
  const fourth = commissionForOrder({
    orderIndex: 4,
    qualifiedCustomers: 4,
    discountedSubtotalCents: 10000,
    productCostCents: 1000,
    shippingCostCents: 0,
  });
  assert.equal(fourth.kind, "percent");
  assert.equal(fourth.rate, 0.2);
  assert.equal(fourth.amountCents, 2000);
  const lifetime = commissionForOrder({
    orderIndex: 6,
    qualifiedCustomers: 15,
    discountedSubtotalCents: 10000,
    productCostCents: 1000,
    shippingCostCents: 0,
  });
  assert.equal(lifetime.rate, 0.25);
  assert.equal(lifetime.amountCents, 2500);
});

test("store credit doubles the commission", () => {
  const credit = commissionForOrder({
    orderIndex: 4,
    qualifiedCustomers: 4,
    discountedSubtotalCents: 10000,
    productCostCents: 1000,
    shippingCostCents: 0,
    asCredit: true,
  });
  assert.equal(credit.amountCents, 2000);
  assert.equal(credit.creditCents, 4000);
});

test("a refund or a self-referral reverses the commission", () => {
  assert.deepEqual(reverseFor("refund"), { status: "reversed", note: "refund" });
  assert.equal(
    isSelfReferral({ partnerUserId: "p", partnerEmail: "a@lab.test", buyerUserId: "p", buyerEmail: "other@lab.test" }),
    true,
  );
  assert.equal(
    isSelfReferral({ partnerUserId: "p", partnerEmail: "a@lab.test", buyerUserId: "q", buyerEmail: "A@lab.test" }),
    true,
  );
  assert.equal(
    isSelfReferral({ partnerUserId: "p", partnerEmail: "a@lab.test", buyerUserId: "q", buyerEmail: "q@lab.test", buyerOwnsCode: true }),
    true,
  );
  assert.equal(
    isSelfReferral({ partnerUserId: "p", partnerEmail: "a@lab.test", buyerUserId: "q", buyerEmail: "q@lab.test" }),
    false,
  );
  assert.equal(reverseFor("self_referral").note, "self_referral");
});

test("commission approves 14 days after shipment and not while cost is pending", () => {
  const shipped = new Date("2026-11-01T00:00:00Z");
  assert.equal(approvalStatus({ status: "accruing", shippedAt: shipped, now: new Date(shipped.getTime() + 13 * day) }), "accruing");
  assert.equal(approvalStatus({ status: "accruing", shippedAt: shipped, now: new Date(shipped.getTime() + 14 * day) }), "approved");
  assert.equal(approvalStatus({ status: "accruing", shippedAt: null, now: new Date(shipped.getTime() + 40 * day) }), "accruing");
  assert.equal(approvalStatus({ status: "pending_review", shippedAt: shipped, now: new Date(shipped.getTime() + 40 * day) }), "pending_review");
});

test("a larger partner rate beats a smaller one and the codes do not stack", () => {
  const best = bestDiscount(34, [
    { code: "BIG", rate: 0.25 },
    { code: "rpxbench", rate: 0.1 },
  ]);
  assert.equal(best.code, "BIG");
  assert.equal(best.discount, 8.5);
  assert.equal(applyPromo(34, "2027").ok, false);
  const partner = applyPromo(34, "rpxbench", { RPXBENCH: 0.1 });
  assert.equal(partner.ok, true);
  if (!partner.ok) return;
  assert.equal(partner.code, "RPXBENCH");
  assert.equal(partner.discount, 3.4);
  assert.notEqual(best.discount, roundSum(partner.discount, best.discount));
});

test("a partner code matches after trim and any letter case", () => {
  assert.equal(normalizeCode(" rpxbench "), "RPXBENCH");
  const spaced = applyPromo(40, " RpxBench ", { RPXBENCH: 0.1 });
  assert.equal(spaced.ok, true);
  if (!spaced.ok) return;
  assert.equal(spaced.code, "RPXBENCH");
  assert.equal(spaced.discount, 4);
  assert.equal(attributePartner("rpxbench", "other1", ["RPXBENCH", "OTHER1"]), "RPXBENCH");
  assert.equal(attributePartner("2027", "other1", ["OTHER1"]), "OTHER1");
  assert.equal(codeProblem("2027"), "That code is already in use.");
  assert.equal(codeProblem("lab10"), "That code is already in use.");
  assert.equal(codeProblem("newyou"), "That code is already in use.");
});

test("the public estimate uses 20 percent then 25 percent and omits the first three", () => {
  const subtotalCents = 3060;
  const one = estimatePartnerEarnings({ paidOrders: 4, averageDiscountedSubtotalCents: subtotalCents });
  assert.equal(one.profitOrders, 3);
  assert.equal(one.ordersAt20, 1);
  assert.equal(one.ordersAt25, 0);
  assert.equal(one.percentCents, 612);
  const community = estimatePartnerEarnings({ paidOrders: 10, averageDiscountedSubtotalCents: subtotalCents });
  assert.equal(community.ordersAt20, 7);
  assert.equal(community.percentCents, 4284);
  const audience = estimatePartnerEarnings({ paidOrders: 20, averageDiscountedSubtotalCents: subtotalCents });
  assert.equal(audience.ordersAt20, 11);
  assert.equal(audience.ordersAt25, 6);
  assert.equal(audience.percentCents, 11 * 612 + 6 * 765);
  assert.equal(estimatePartnerEarnings({ paidOrders: 2, averageDiscountedSubtotalCents: subtotalCents }).percentCents, 0);
  const repeat = estimatePartnerEarnings({ buyers: 10, ordersPerBuyer: 2, averageDiscountedSubtotalCents: subtotalCents });
  assert.equal(repeat.profitOrders, 3);
  assert.equal(repeat.ordersAt25, 0);
  assert.equal(repeat.ordersAt20, 17);
  assert.equal(repeat.percentCents, 17 * 612);
  const lifetimeBuyers = estimatePartnerEarnings({ buyers: 15, ordersPerBuyer: 1, averageDiscountedSubtotalCents: subtotalCents });
  assert.equal(lifetimeBuyers.ordersAt20, 11);
  assert.equal(lifetimeBuyers.ordersAt25, 1);
  const lifetimeRepeat = estimatePartnerEarnings({ buyers: 15, ordersPerBuyer: 2, averageDiscountedSubtotalCents: subtotalCents });
  assert.equal(lifetimeRepeat.profitOrders, 3);
  assert.equal(lifetimeRepeat.ordersAt20, 25);
  assert.equal(lifetimeRepeat.ordersAt25, 2);
  assert.equal(lifetimeRepeat.percentCents, 25 * 612 + 2 * 765);
  assert.equal(discountedProductSubtotal(34), 30.6);
  assert.equal(medianPrice([40, 10, 30]), 30);
  assert.equal(medianPrice([10, 40]), 25);
});

function roundSum(left: number, right: number) {
  return left + right;
}
