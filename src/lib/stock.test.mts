import assert from "node:assert/strict";
import { test } from "node:test";
import { isOutOfStock, stockIssue, unitsBySku, unitsFor } from "./stock.ts";

test("a missing count and a zero count are out of stock", () => {
  assert.equal(isOutOfStock(undefined), true);
  assert.equal(isOutOfStock(0), true);
  assert.equal(isOutOfStock(1), false);
  assert.equal(stockIssue([{ sku: "ghk1", quantity: 1, label: "GHK-Cu 50 mg" }], {}), "GHK-Cu 50 mg is out of stock.");
  assert.equal(stockIssue([{ sku: "ghk1", quantity: 1, label: "GHK-Cu 50 mg" }], { ghk1: 0 }), "GHK-Cu 50 mg is out of stock.");
});

test("a pack draws units from the single-vial row and cannot exceed it", () => {
  assert.deepEqual(unitsFor("PX-3-RT_10mg__x10", 2), { stockSku: "PX-3-RT_10mg", units: 20 });
  const counts = { "PX-3-RT_10mg": 20 };
  assert.equal(stockIssue([{ sku: "PX-3-RT_10mg__x10", quantity: 1, label: "PX 3-RT 10 mg" }], counts), null);
  assert.equal(
    stockIssue([{ sku: "PX-3-RT_10mg__x10", quantity: 3, label: "PX 3-RT 10 mg" }], counts),
    "Only 20 of PX 3-RT 10 mg are available.",
  );
  assert.equal(unitsBySku([{ sku: "PX-3-RT_10mg", quantity: 2 }, { sku: "PX-3-RT_10mg__x2", quantity: 1 }]).get("PX-3-RT_10mg"), 4);
});

test("an explicit catalog pack uses its own row", () => {
  assert.equal(stockIssue([{ sku: "ghk2", quantity: 1, label: "GHK-Cu 50 mg" }], { ghk1: 20, ghk2: 0 }), "GHK-Cu 50 mg is out of stock.");
});
