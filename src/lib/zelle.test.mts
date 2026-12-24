import assert from "node:assert/strict";
import fs from "node:fs";
import { test } from "node:test";
import { decodeCheckoutNotes, encodeCheckoutNotes } from "./checkout-notes.ts";
import { moneyDue, zelleAmountCopy, zellePhoneDigits, zelleRecipientName, zelleRecipientPhone } from "./zelle.ts";

test("Zelle recipient defaults match the approved confirmation copy", () => {
  assert.equal(zelleRecipientName(), "Robert Krzak");
  assert.equal(zelleRecipientPhone(), "708-267-3394");
  assert.equal(zellePhoneDigits("708-267-3394"), "7082673394");
  assert.equal(moneyDue(84.99), "$84.99");
  assert.equal(zelleAmountCopy(84.99), "84.99");
});

test("optional payer name and order notes round-trip through the organization field", () => {
  const stored = encodeCheckoutNotes({ payerName: "Alex Rivera", notes: "Leave at the lab desk" });
  assert.equal(stored, "Paying from: Alex Rivera\nNotes: Leave at the lab desk");
  assert.deepEqual(decodeCheckoutNotes(stored), { payerName: "Alex Rivera", notes: "Leave at the lab desk" });
  assert.deepEqual(decodeCheckoutNotes("Campus lab"), { payerName: "", notes: "Campus lab" });
});

test("Zelle quotes keep card pricing and do not apply the old manual-payment discount", () => {
  const quote = fs.readFileSync(new URL("./quote.ts", import.meta.url), "utf8");
  const orders = fs.readFileSync(new URL("../app/api/orders/route.ts", import.meta.url), "utf8");
  assert.match(quote, /export type PaymentChoice = "card" \| "bank" \| "crypto" \| "zelle"/);
  assert.match(quote, /input\.paymentMethod === "bank" \|\| input\.paymentMethod === "crypto"/);
  assert.match(orders, /paymentMethod: PaymentChoice = "zelle"/);
  assert.match(orders, /pending_zelle/);
  assert.doesNotMatch(orders, /manualPaymentInstructions/);
});
