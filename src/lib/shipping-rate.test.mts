import assert from "node:assert/strict";
import { test } from "node:test";
import { shippingMethodName, shippingMethods, shippingQuote } from "./commerce.ts";
import { applyPromo } from "./commerce.ts";

test("paid shipping is 19.95 and named Coldpack Fedex 2 Day Shipping", () => {
  const paid = shippingMethods.find((method) => method.id === "ground");
  const other = shippingMethods.find((method) => method.id === "two-day");
  assert.ok(paid);
  assert.ok(other);
  assert.equal(paid.price, 19.95);
  assert.equal(paid.label, "Coldpack Fedex 2 Day Shipping");
  assert.equal(other.label, shippingMethodName);
  assert.equal(shippingQuote(34, "ground").price, 19.95);
  assert.equal(shippingQuote(200, "ground").price, 0);
  assert.equal(shippingQuote(200, "two-day").price, 0);
});

test("promo 2027 does not reduce the shipping charge", () => {
  const promo = applyPromo(34, "2027");
  assert.equal(promo.ok, true);
  if (!promo.ok) return;
  const shipping = shippingQuote(promo.total, "ground").price;
  assert.equal(promo.discount, 8.5);
  assert.equal(shipping, 19.95);
  assert.equal(Math.round((promo.total + shipping) * 100) / 100, 45.45);
});
