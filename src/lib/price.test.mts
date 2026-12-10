import assert from "node:assert/strict";
import fs from "node:fs";
import { test } from "node:test";
import { effectivePrice, merchandiseFromOverride, overrideToStore, parseSellingPrice, quotedListPrice } from "./price.ts";

test("effective price uses the override only when it is set", () => {
  assert.equal(effectivePrice(75, null), 75);
  assert.equal(effectivePrice(75, undefined), 75);
  assert.equal(effectivePrice(75, 8000), 80);
  assert.equal(effectivePrice(null, 8000), 80);
  assert.equal(quotedListPrice(75, undefined), 75);
  assert.equal(quotedListPrice(75, 85), 85);
});

test("selling price must be a positive number", () => {
  assert.equal(parseSellingPrice("").ok, false);
  assert.equal(parseSellingPrice("0").ok, false);
  assert.equal(parseSellingPrice("-5").ok, false);
  assert.equal(parseSellingPrice("abc").ok, false);
  assert.deepEqual(parseSellingPrice("75"), { ok: true, cents: 7500 });
  assert.equal(overrideToStore(75, 7500), null);
  assert.equal(overrideToStore(75, 8000), 8000);
});

test("server quote total uses the price override, not the catalog price", () => {
  assert.equal(merchandiseFromOverride(75, 2, undefined), 150);
  assert.equal(merchandiseFromOverride(75, 2, 85), 170);
  assert.notEqual(merchandiseFromOverride(75, 2, 85), merchandiseFromOverride(75, 2, undefined));
  const quote = fs.readFileSync(new URL("./quote.ts", import.meta.url), "utf8");
  const orders = fs.readFileSync(new URL("../app/api/orders/route.ts", import.meta.url), "utf8");
  assert.match(quote, /quotedListPrice\(match\.option\.price, input\.prices\?\.\[line\.sku\]\)/);
  assert.match(quote, /listPrice \* line\.quantity/);
  assert.match(orders, /dollarOverrides\(await loadPriceOverrides\(\)\)/);
  assert.match(orders, /prices,/);
});
