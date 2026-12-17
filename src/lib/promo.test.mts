import assert from "node:assert/strict";
import { test } from "node:test";
import { applyPromo } from "./commerce.ts";

test("2027 is no longer accepted", () => {
  const exact = applyPromo(34, "2027");
  assert.equal(exact.ok, false);
  const spaced = applyPromo(40, "2027 ");
  assert.equal(spaced.ok, false);
});

test("an invalid promo code is rejected", () => {
  const invalid = applyPromo(40, "nope");
  assert.equal(invalid.ok, false);
  if (invalid.ok) return;
  assert.equal(invalid.error, "That promo code is not valid.");
});
