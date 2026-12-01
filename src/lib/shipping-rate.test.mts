import assert from "node:assert/strict";
import { test } from "node:test";
import { shippingMethodName, shippingMethods, shippingQuote } from "./commerce.ts";
import { applyPromo } from "./commerce.ts";

test("paid shipping is the only method at 19.95", () => {
  assert.equal(shippingMethods.length, 1);
  const paid = shippingMethods[0];
  assert.equal(paid.price, 19.95);
  assert.equal(paid.label, "Coldpack Fedex 2 Day Shipping");
  assert.equal(paid.detail, "Tracked Shipping. Free over $200+");
  assert.equal(paid.label, shippingMethodName);
  assert.equal(shippingQuote(34, "coldpack").price, 19.95);
  assert.equal(shippingQuote(34, "two-day").price, 19.95);
  assert.equal(shippingQuote(34, "ground").price, 19.95);
  assert.equal(shippingQuote(200, "two-day").price, 0);
  assert.equal(shippingQuote(200, "coldpack").price, 0);
});

test("promo 2027 does not reduce the shipping charge", () => {
  const promo = applyPromo(34, "2027");
  assert.equal(promo.ok, true);
  if (!promo.ok) return;
  const shipping = shippingQuote(promo.total, "coldpack").price;
  assert.equal(promo.discount, 8.5);
  assert.equal(shipping, 19.95);
  assert.equal(Math.round((promo.total + shipping) * 100) / 100, 45.45);
});
