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
  ladderProgress,
  medianPrice,
  normalizeCode,
  percentForCustomers,
  reverseFor,
} from "./partners.ts";

const day = 24 * 60 * 60 * 1000;

test("every referred paid order pays 20 percent from the first order", () => {
  const first = commissionForOrder({
    orderIndex: 1,
    qualifiedCustomers: 1,
    discountedSubtotalCents: 10000,
    productCostCents: null,
    shippingCostCents: null,
  });
  assert.equal(first.kind, "percent");
  assert.equal(first.status, "accruing");
  assert.equal(first.rate, 0.2);
  assert.equal(first.amountCents, 2000);
  assert.equal(first.creditCents, 2000);
  assert.equal(first.note, "");
  const third = commissionForOrder({
    orderIndex: 3,
    qualifiedCustomers: 3,
    discountedSubtotalCents: 10000,
    productCostCents: 2000,
    shippingCostCents: 500,
  });
  assert.equal(third.kind, "percent");
  assert.equal(third.rate, 0.2);
  assert.equal(third.amountCents, 2000);
});

test("a missing product cost or shipping cost still accrues commission", () => {
  const missingCost = commissionForOrder({
    orderIndex: 2,
    qualifiedCustomers: 1,
    discountedSubtotalCents: 5000,
    productCostCents: null,
    shippingCostCents: 800,
  });
  assert.equal(missingCost.status, "accruing");
  assert.equal(missingCost.amountCents, 1000);
  const missingShip = commissionForOrder({
    orderIndex: 2,
    qualifiedCustomers: 1,
    discountedSubtotalCents: 5000,
    productCostCents: 1000,
    shippingCostCents: null,
  });
  assert.equal(missingShip.status, "accruing");
  assert.equal(missingShip.note, "");
  const later = commissionForOrder({
    orderIndex: 4,
    qualifiedCustomers: 4,
    discountedSubtotalCents: 5000,
    productCostCents: null,
    shippingCostCents: null,
  });
  assert.equal(later.status, "accruing");
  assert.equal(later.kind, "percent");
  assert.equal(later.amountCents, 1000);
});

test("the rate is 25 percent after 15 customers and a manual override still wins", () => {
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
  assert.equal(percentForCustomers(15), 0.25);
  assert.equal(percentForCustomers(15, 3000), 0.3);
  const override = commissionForOrder({
    orderIndex: 1,
    qualifiedCustomers: 1,
    discountedSubtotalCents: 10000,
    overrideBps: 1800,
  });
  assert.equal(override.rate, 0.18);
  assert.equal(override.amountCents, 1800);
});

test("store credit matches the cash commission", () => {
  const credit = commissionForOrder({
    orderIndex: 4,
    qualifiedCustomers: 4,
    discountedSubtotalCents: 10000,
    productCostCents: 1000,
    shippingCostCents: 0,
    asCredit: true,
  });
  assert.equal(credit.amountCents, 2000);
  assert.equal(credit.creditCents, 2000);
});

test("ladder progress tracks 15 buyers for 25 percent for life", () => {
  const early = ladderProgress(4);
  assert.equal(early.next?.at, 15);
  assert.equal(early.next?.label, "25% for life");
  assert.equal(early.lifetime, false);
  assert.equal(early.rate, 0.2);
  const unlocked = ladderProgress(15);
  assert.equal(unlocked.next, null);
  assert.equal(unlocked.lifetime, true);
  assert.equal(unlocked.rate, 0.25);
  assert.equal(unlocked.progress, 1);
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

test("commission approves 14 days after shipment and not while a row is pending review", () => {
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

test("the public estimate uses 20 percent then 25 percent from the first order", () => {
  const subtotalCents = 3060;
  const one = estimatePartnerEarnings({ paidOrders: 4, averageDiscountedSubtotalCents: subtotalCents });
  assert.equal(one.ordersAt20, 4);
  assert.equal(one.ordersAt25, 0);
  assert.equal(one.percentCents, 4 * 612);
  const community = estimatePartnerEarnings({ paidOrders: 10, averageDiscountedSubtotalCents: subtotalCents });
  assert.equal(community.ordersAt20, 10);
  assert.equal(community.percentCents, 10 * 612);
  const audience = estimatePartnerEarnings({ paidOrders: 20, averageDiscountedSubtotalCents: subtotalCents });
  assert.equal(audience.ordersAt20, 14);
  assert.equal(audience.ordersAt25, 6);
  assert.equal(audience.percentCents, 14 * 612 + 6 * 765);
  assert.equal(estimatePartnerEarnings({ paidOrders: 2, averageDiscountedSubtotalCents: subtotalCents }).percentCents, 2 * 612);
  const repeat = estimatePartnerEarnings({ buyers: 10, ordersPerBuyer: 2, averageDiscountedSubtotalCents: subtotalCents });
  assert.equal(repeat.ordersAt25, 0);
  assert.equal(repeat.ordersAt20, 20);
  assert.equal(repeat.percentCents, 20 * 612);
  const lifetimeBuyers = estimatePartnerEarnings({ buyers: 15, ordersPerBuyer: 1, averageDiscountedSubtotalCents: subtotalCents });
  assert.equal(lifetimeBuyers.ordersAt20, 14);
  assert.equal(lifetimeBuyers.ordersAt25, 1);
  const lifetimeRepeat = estimatePartnerEarnings({ buyers: 15, ordersPerBuyer: 2, averageDiscountedSubtotalCents: subtotalCents });
  assert.equal(lifetimeRepeat.ordersAt20, 28);
  assert.equal(lifetimeRepeat.ordersAt25, 2);
  assert.equal(lifetimeRepeat.percentCents, 28 * 612 + 2 * 765);
  assert.equal(discountedProductSubtotal(34), 30.6);
  assert.equal(medianPrice([40, 10, 30]), 30);
  assert.equal(medianPrice([10, 40]), 25);
});

function roundSum(left: number, right: number) {
  return left + right;
}
