import assert from "node:assert/strict";
import { test } from "node:test";
import { applyPromo } from "./commerce.ts";

test("2027 takes 25 percent off the cart subtotal with cent rounding", () => {
  const exact = applyPromo(34, "2027");
  assert.equal(exact.ok, true);
  if (!exact.ok) return;
  assert.equal(exact.code, "2027");
  assert.equal(exact.discount, 8.5);
  assert.equal(exact.total, 25.5);

  const halfUp = applyPromo(10.03, "2027");
  assert.equal(halfUp.ok, true);
  if (!halfUp.ok) return;
  assert.equal(halfUp.discount, 2.51);
  assert.equal(halfUp.total, 7.52);

  const halfDown = applyPromo(10.01, "2027");
  assert.equal(halfDown.ok, true);
  if (!halfDown.ok) return;
  assert.equal(halfDown.discount, 2.5);
  assert.equal(halfDown.total, 7.51);
});

test("a trailing space still matches 2027", () => {
  const spaced = applyPromo(40, "2027 ");
  assert.equal(spaced.ok, true);
  if (!spaced.ok) return;
  assert.equal(spaced.code, "2027");
  assert.equal(spaced.discount, 10);
  assert.equal(spaced.total, 30);
});

test("an invalid promo code is rejected", () => {
  const invalid = applyPromo(40, "nope");
  assert.equal(invalid.ok, false);
  if (invalid.ok) return;
  assert.equal(invalid.error, "That promo code is not valid.");
});
