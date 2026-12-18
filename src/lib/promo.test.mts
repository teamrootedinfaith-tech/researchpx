import assert from "node:assert/strict";
import { test } from "node:test";
import { applyPromo } from "./commerce.ts";

test("NEWYOU takes 25 percent off the merchandise in any letter case", () => {
  const lower = applyPromo(40, "newyou");
  assert.equal(lower.ok, true);
  if (!lower.ok) return;
  assert.equal(lower.code, "NEWYOU");
  assert.equal(lower.discount, 10);
  assert.equal(lower.total, 30);
  const spaced = applyPromo(80, " NewYou ");
  assert.equal(spaced.ok, true);
  if (!spaced.ok) return;
  assert.equal(spaced.discount, 20);
});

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
