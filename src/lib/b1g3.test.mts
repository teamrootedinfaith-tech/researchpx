import assert from "node:assert/strict";
import fs from "node:fs";
import { test } from "node:test";
import { applyB1g3, b1g3Progress, quoteCart } from "./quote.ts";
import { unitsBySku } from "./stock.ts";

function quote(lines: { sku: string; quantity: number }[], extra?: { promoCode?: string; shippingMethod?: string }) {
  return quoteCart({
    lines,
    shippingMethod: extra?.shippingMethod ?? "priority",
    promoCode: extra?.promoCode ?? "",
    paymentMethod: "zelle",
  });
}

test("0 to 3 peptide vials unlock no free vials", () => {
  for (const quantity of [0, 1, 2, 3]) {
    const progress = b1g3Progress(quantity);
    assert.equal(progress.freeVialCount, 0);
    assert.equal(progress.unlocked, false);
    assert.equal(progress.needed, 4 - quantity);
  }
  const empty = applyB1g3([]);
  assert.equal(empty.eligibleVialCount, 0);
  assert.equal(empty.discount, 0);
  const three = quote([{ sku: "PX-3-RT_10mg", quantity: 3 }]);
  assert.equal(three.ok, true);
  if (!three.ok) return;
  assert.equal(three.eligibleVialCount, 3);
  assert.equal(three.freeVialCount, 0);
  assert.equal(three.b1g3Discount, 0);
  assert.equal(three.merchandise, 240);
  assert.equal(three.b1g3Needed, 1);
});

test("4 mix-and-match vials make the 3 lowest-priced vials free", () => {
  const result = quote([
    { sku: "PX-3-RT_10mg", quantity: 2 },
    { sku: "NAD+_500mg", quantity: 1 },
    { sku: "PX-2-TZ_10mg", quantity: 1 },
  ]);
  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.equal(result.listMerchandise, 280);
  assert.equal(result.freeVialCount, 3);
  assert.equal(result.b1g3Discount, 200);
  assert.equal(result.merchandise, 80);
  assert.equal(result.b1g3Unlocked, true);
  const free = Object.fromEntries(result.lines.map((line) => [line.sku, line.freeVials]));
  assert.equal(free["PX-2-TZ_10mg"], 1);
  assert.equal(free["NAD+_500mg"], 1);
  assert.equal(free["PX-3-RT_10mg"], 1);
});

test("5 vials still free only 3, and 8 vials free 6 lowest-priced", () => {
  const five = quote([{ sku: "ghk1", quantity: 5 }]);
  assert.equal(five.ok, true);
  if (!five.ok) return;
  assert.equal(five.freeVialCount, 3);
  assert.equal(five.merchandise, 100);
  assert.equal(five.b1g3Needed, 3);

  const eight = quote([
    { sku: "PX-3-RT_10mg", quantity: 4 },
    { sku: "ghk1", quantity: 4 },
  ]);
  assert.equal(eight.ok, true);
  if (!eight.ok) return;
  assert.equal(eight.eligibleVialCount, 8);
  assert.equal(eight.freeVialCount, 6);
  assert.equal(eight.b1g3Discount, 360);
  assert.equal(eight.merchandise, 160);
});

test("PX H20 stays regular price and never counts toward B1G3", () => {
  const result = quote([
    { sku: "PX-3-RT_10mg", quantity: 3 },
    { sku: "PX-H20_3mL", quantity: 4 },
  ]);
  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.equal(result.eligibleVialCount, 3);
  assert.equal(result.freeVialCount, 0);
  assert.equal(result.merchandise, 280);
  const water = result.lines.find((line) => line.sku === "PX-H20_3mL");
  assert.equal(water?.freeVials, 0);
  assert.equal(water?.lineTotal, 40);
});

test("promo codes apply to the paid subtotal after B1G3", () => {
  const result = quote(
    [
      { sku: "PX-3-RT_10mg", quantity: 2 },
      { sku: "NAD+_500mg", quantity: 1 },
      { sku: "PX-2-TZ_10mg", quantity: 1 },
    ],
    { promoCode: "NEWYOU" },
  );
  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.equal(result.merchandise, 80);
  assert.equal(result.promo, 20);
  assert.equal(result.amountTowardFreeShipping, 60);
  assert.equal(result.shipping, 9.99);
});

test("free Priority shipping uses the paid subtotal after B1G3 and promo", () => {
  const under = quote([{ sku: "PX-3-RT_30mg", quantity: 4 }]);
  assert.equal(under.ok, true);
  if (!under.ok) return;
  assert.equal(under.listMerchandise, 960);
  assert.equal(under.merchandise, 240);
  assert.equal(under.shipping, 0);

  const afterPromo = quote([{ sku: "PX-3-RT_30mg", quantity: 4 }], { promoCode: "NEWYOU" });
  assert.equal(afterPromo.ok, true);
  if (!afterPromo.ok) return;
  assert.equal(afterPromo.merchandise, 240);
  assert.equal(afterPromo.promo, 60);
  assert.equal(afterPromo.amountTowardFreeShipping, 180);
  assert.equal(afterPromo.shipping, 9.99);

  const overnight = quote([{ sku: "PX-3-RT_30mg", quantity: 4 }], { shippingMethod: "overnight" });
  assert.equal(overnight.ok, true);
  if (!overnight.ok) return;
  assert.equal(overnight.shipping, 29.99);
});

test("stock checks count every paid and free vial", () => {
  const result = quote([
    { sku: "PX-3-RT_10mg", quantity: 2 },
    { sku: "NAD+_500mg", quantity: 1 },
    { sku: "PX-2-TZ_10mg", quantity: 1 },
  ]);
  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.equal(result.lines.reduce((sum, line) => sum + line.quantity, 0), 4);
  const need = unitsBySku(result.lines);
  assert.equal(need.get("PX-3-RT_10mg"), 2);
  assert.equal(need.get("NAD+_500mg"), 1);
  assert.equal(need.get("PX-2-TZ_10mg"), 1);
  const orders = fs.readFileSync(new URL("../app/api/orders/route.ts", import.meta.url), "utf8");
  const admin = fs.readFileSync(new URL("./admin-store.ts", import.meta.url), "utf8");
  const stockDb = fs.readFileSync(new URL("./stock-db.ts", import.meta.url), "utf8");
  assert.match(orders, /stockErrorFor\(quote\.lines\.map/);
  assert.match(admin, /decrementPaidStock\(tx, order\.lines\)/);
  assert.match(stockDb, /unitsBySku\(lines\)/);
});

test("legacy pack SKUs expand into individual vials", () => {
  const packed = applyB1g3([{ sku: "ghk1__x2", quantity: 2, listPrice: 100 }]);
  assert.equal(packed.eligibleVialCount, 4);
  assert.equal(packed.freeVialCount, 3);
  const catalogPack = applyB1g3([{ sku: "ghk2", quantity: 2, listPrice: 100 }]);
  assert.equal(catalogPack.eligibleVialCount, 4);
  assert.equal(catalogPack.freeVialCount, 3);
});
