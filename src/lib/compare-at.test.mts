import assert from "node:assert/strict";
import { test } from "node:test";
import { compareSavings, parseCompareAt, resolveCompareCents } from "./compare-at.ts";

test("savings percent comes from the two prices", () => {
  const save = compareSavings(75, 10000);
  assert.equal(save?.percent, 25);
  assert.equal(save?.saved, 25);
  assert.equal(save?.compareCents, 10000);
  assert.equal(compareSavings(49.99, 7999)?.saved, 30);
  assert.equal(compareSavings(75, 7500), null);
  assert.equal(compareSavings(75, null), null);
});

test("a pack without its own compare-at uses the vial discount", () => {
  assert.equal(resolveCompareCents({ price: 40, compareAtCents: 8000 }), 8000);
  assert.equal(resolveCompareCents({ price: 141, compareAtCents: null, basePrice: 40, baseCompareAtCents: 8000 }), 28200);
  assert.equal(resolveCompareCents({ price: 75, compareAtCents: 8000, basePrice: 40, baseCompareAtCents: 8000, units: 2 }), 16000);
  assert.equal(resolveCompareCents({ price: 106, compareAtCents: 8000, basePrice: 40, baseCompareAtCents: 8000, units: 3 }), 24000);
  assert.equal(resolveCompareCents({ price: 40, compareAtCents: null }), null);
  assert.equal(resolveCompareCents({ price: 40, compareAtCents: 4000 }), null);
});

test("compare-at must be blank or greater than the price", () => {
  assert.deepEqual(parseCompareAt(34, ""), { ok: true, cents: null });
  assert.deepEqual(parseCompareAt(34, "  "), { ok: true, cents: null });
  assert.equal(parseCompareAt(34, "34").ok, false);
  assert.equal(parseCompareAt(34, "20").ok, false);
  assert.equal(parseCompareAt(34, "0").ok, false);
  assert.equal(parseCompareAt(34, "abc").ok, false);
  assert.deepEqual(parseCompareAt(34, "40"), { ok: true, cents: 4000 });
});
