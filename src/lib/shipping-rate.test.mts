import assert from "node:assert/strict";
import { test } from "node:test";
import { applyPromo, arrivalFor, shippingMethodName, shippingMethods, shippingProtectionHook, shippingQuote } from "./commerce.ts";

test("priority is $9.99 and overnight is $29.99", () => {
  assert.equal(shippingMethods.length, 2);
  assert.equal(shippingMethods[0].id, "priority");
  assert.equal(shippingMethods[0].price, 9.99);
  assert.equal(shippingMethods[0].label, "2–3 Day Priority Shipping");
  assert.equal(shippingMethods[0].label, shippingMethodName);
  assert.equal(shippingMethods[1].id, "overnight");
  assert.equal(shippingMethods[1].price, 29.99);
  assert.equal(shippingMethods[1].freeEligible, false);
  assert.equal(shippingProtectionHook.enabled, false);
  assert.equal(shippingProtectionHook.price, 2.35);
});

test("free shipping applies to priority only", () => {
  assert.equal(shippingQuote(34, "priority").price, 9.99);
  assert.equal(shippingQuote(34, "overnight").price, 29.99);
  assert.equal(shippingQuote(34, "coldpack").price, 9.99);
  assert.equal(shippingQuote(200, "priority").price, 0);
  assert.equal(shippingQuote(200, "overnight").price, 29.99);
  assert.equal(shippingQuote(34, "priority", { founder: true }).price, 0);
  assert.equal(shippingQuote(34, "overnight", { founder: true }).price, 29.99);
});

test("promo 2027 does not reduce the shipping charge", () => {
  const promo = applyPromo(34, "2027");
  assert.equal(promo.ok, true);
  if (!promo.ok) return;
  const shipping = shippingQuote(promo.total, "priority").price;
  assert.equal(promo.discount, 8.5);
  assert.equal(shipping, 9.99);
  assert.equal(Math.round((promo.total + shipping) * 100) / 100, 35.49);
});

test("arrival dates use business days", () => {
  const fridayAfterCutoff = new Date("2026-12-11T20:00:00.000Z");
  const priority = arrivalFor("priority", fridayAfterCutoff);
  const overnight = arrivalFor("overnight", fridayAfterCutoff);
  assert.equal(priority.arrives, "Arrives Wed, Dec 16");
  assert.equal(overnight.arrives, "Arrives Tue, Dec 15");
  const mondayMorning = new Date("2026-12-14T14:00:00.000Z");
  assert.equal(arrivalFor("priority", mondayMorning).arrives, "Arrives Wed, Dec 16");
  assert.equal(arrivalFor("overnight", mondayMorning).arrives, "Arrives Tue, Dec 15");
});
