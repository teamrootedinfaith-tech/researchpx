import assert from "node:assert/strict";
import { test } from "node:test";
import { addToCartPayload, initiateCheckoutPayload, pixelId, publicName, viewContentPayload } from "./tiktok.ts";

const banned = String.fromCharCode(82, 101, 116, 97, 116, 114, 117, 116, 105, 100, 101);

test("pixel id keeps the public fallback when the env value is empty or unsafe", () => {
  assert.equal(pixelId(undefined), "DCAIVH3C77U7K0UGBVD0");
  assert.equal(pixelId("  "), "DCAIVH3C77U7K0UGBVD0");
  assert.equal(pixelId("bad id"), "DCAIVH3C77U7K0UGBVD0");
  assert.equal(pixelId("ABC123"), "ABC123");
});

test("view content uses the slug, display name, and price", () => {
  const payload = viewContentPayload({ slug: "px-3-rt", name: "PX 3-RT", price: 49 });
  assert.equal(payload.currency, "USD");
  assert.equal(payload.value, 49);
  assert.deepEqual(payload.contents[0], {
    content_id: "px-3-rt",
    content_type: "product",
    content_name: "PX 3-RT",
    price: 49,
  });
  assert.equal("email" in payload, false);
  assert.equal("phone" in payload, false);
});

test("add to cart multiplies the unit price and keeps the display name", () => {
  const payload = addToCartPayload({ slug: "px-1-sm", name: "PX 1-SM", quantity: 2, price: 10.5 });
  assert.equal(payload.value, 21);
  assert.equal(payload.contents[0]?.content_id, "px-1-sm");
  assert.equal(payload.contents[0]?.content_name, "PX 1-SM");
  assert.equal(payload.contents[0]?.quantity, 2);
});

test("a blocked name is replaced with the slug before it can be sent", () => {
  assert.equal(publicName(banned, "px-3-rt"), "px-3-rt");
  const payload = viewContentPayload({ slug: "px-3-rt", name: banned, price: 12 });
  assert.equal(payload.contents[0]?.content_name, "px-3-rt");
  assert.equal(JSON.stringify(payload).toLowerCase().includes(banned.toLowerCase()), false);
});

test("checkout payload lists lines and the cart value without contact fields", () => {
  const payload = initiateCheckoutPayload(
    [
      { slug: "ghk-cu", name: "GHK-Cu", quantity: 1, price: 40 },
      { slug: "px-h20", name: "PX H20", quantity: 1, price: null },
    ],
    40,
  );
  assert.equal(payload.value, 40);
  assert.equal(payload.contents.length, 2);
  assert.equal(payload.contents[1]?.content_name, "PX H20");
  assert.equal("email" in payload, false);
  assert.equal(JSON.stringify(payload).includes("@"), false);
});
