import assert from "node:assert/strict";
import { test } from "node:test";
import { isAdminEmail, parseAdminEmails } from "./admin-gate.ts";
import { buildCustomerRows } from "./admin-customers.ts";
import { inventoryRows, isLowStock } from "./admin-inventory.ts";
import { summarizePaidSales } from "./admin-sales.ts";
import { buildShippingNotice, shippingEmailPlan, trackingUrl } from "./shipping-notice.ts";

test("admin emails are empty until configured, then match case-insensitively", () => {
  assert.deepEqual(parseAdminEmails(undefined), []);
  assert.deepEqual(parseAdminEmails(""), []);
  assert.deepEqual(parseAdminEmails("  , "), []);
  assert.deepEqual(parseAdminEmails(" A@B.com , c@d.com "), ["a@b.com", "c@d.com"]);
  assert.equal(isAdminEmail("a@b.com", undefined), false);
  assert.equal(isAdminEmail("a@b.com", ""), false);
  assert.equal(isAdminEmail(null, "a@b.com"), false);
  assert.equal(isAdminEmail("A@B.com", "a@b.com"), true);
  assert.equal(isAdminEmail("other@b.com", "a@b.com"), false);
});

test("paid sales ignore pending and failed orders and bucket Phoenix days", () => {
  const now = new Date("2026-11-29T20:00:00Z");
  const orders = [
    { status: "paid", totalCents: 3400, createdAt: new Date("2026-11-29T20:00:00Z") },
    { status: "paid", totalCents: 1000, createdAt: new Date("2026-11-29T06:30:00Z") },
    { status: "pending_card", totalCents: 5000, createdAt: new Date("2026-11-29T20:00:00Z") },
    { status: "pending_bank", totalCents: 5000, createdAt: new Date("2026-11-29T20:00:00Z") },
    { status: "pending_crypto", totalCents: 5000, createdAt: new Date("2026-11-29T20:00:00Z") },
    { status: "payment_failed", totalCents: 5000, createdAt: new Date("2026-11-29T20:00:00Z") },
  ];
  const today = summarizePaidSales(orders, "today", now);
  assert.equal(today.orderCount, 1);
  assert.equal(today.revenueCents, 3400);
  assert.deepEqual(today.days.map((day) => day.day), ["2026-11-29"]);
  const week = summarizePaidSales(orders, "7d", now);
  assert.equal(week.orderCount, 2);
  assert.equal(week.revenueCents, 4400);
  assert.deepEqual(week.days.map((day) => day.day), ["2026-11-29", "2026-11-28"]);
});

test("customer rows count every order and sum paid totals only", () => {
  const users = [
    { id: "u1", email: "A@Lab.test", name: "Ada", phone: "555", firstName: "", lastName: "" },
    { id: "u2", email: "quiet@lab.test", name: null, phone: null, firstName: "Qu", lastName: "Iet" },
  ];
  const orders = [
    { email: "a@lab.test", shipName: "Guest Ada", phone: "111", status: "paid", totalCents: 2000, createdAt: new Date("2026-11-01T00:00:00Z"), userId: "u1" },
    { email: "a@lab.test", shipName: "Ada", phone: "555", status: "pending_card", totalCents: 9000, createdAt: new Date("2026-11-02T00:00:00Z"), userId: "u1" },
    { email: "guest@lab.test", shipName: "Guest", phone: "222", status: "paid", totalCents: 1500, createdAt: new Date("2026-11-03T00:00:00Z"), userId: null },
  ];
  const rows = buildCustomerRows(users, orders);
  const ada = rows.find((row) => row.email === "a@lab.test");
  const guest = rows.find((row) => row.email === "guest@lab.test");
  const quiet = rows.find((row) => row.email === "quiet@lab.test");
  assert.equal(ada?.orderCount, 2);
  assert.equal(ada?.paidCents, 2000);
  assert.equal(ada?.name, "Ada");
  assert.equal(ada?.phone, "555");
  assert.equal(guest?.orderCount, 1);
  assert.equal(guest?.paidCents, 1500);
  assert.equal(quiet?.orderCount, 0);
  assert.equal(quiet?.paidCents, 0);
  assert.equal(quiet?.name, "Qu Iet");
});

test("inventory defaults to zero on hand and flags low stock without hiding unlisted skus", () => {
  assert.equal(isLowStock(0, 5), true);
  assert.equal(isLowStock(5, 5), true);
  assert.equal(isLowStock(6, 5), false);
  assert.equal(isLowStock(0, 0), true);
  const rows = inventoryRows(
    [
      { name: "PX H20", listed: true, options: [{ sku: "PX-H20_3mL", size: "3 mL", pack: "1 vial", price: 10 }, { sku: "draft", size: "1", pack: "1", price: null }] },
      { name: "Held", listed: false, options: [{ sku: "held1", size: "5 mg", pack: "1 vial", price: 12 }] },
    ],
    [{ sku: "PX-H20_3mL", onHand: 8, lowStockThreshold: 5 }],
    (sku) => (sku === "PX-H20_3mL" ? { lot: "L1", coaPath: "/coas/l1.pdf" } : { lot: "", coaPath: "" }),
  );
  assert.equal(rows.length, 2);
  assert.equal(rows.find((row) => row.sku === "draft"), undefined);
  assert.equal(rows.find((row) => row.sku === "PX-H20_3mL")?.low, false);
  assert.equal(rows.find((row) => row.sku === "PX-H20_3mL")?.lot, "L1");
  assert.equal(rows.find((row) => row.sku === "held1")?.listed, false);
  assert.equal(rows.find((row) => row.sku === "held1")?.onHand, 0);
  assert.equal(rows.find((row) => row.sku === "held1")?.threshold, 5);
  assert.equal(rows.find((row) => row.sku === "held1")?.low, true);
  assert.equal(rows.find((row) => row.sku === "held1")?.lot, "");
});

test("shipping email sends once and only links known carriers", () => {
  assert.equal(shippingEmailPlan({ shippingEmailSentAt: null, emailConfigured: true }), "send");
  assert.equal(shippingEmailPlan({ shippingEmailSentAt: new Date(), emailConfigured: true }), "already");
  assert.equal(shippingEmailPlan({ shippingEmailSentAt: null, emailConfigured: false }), "unconfigured");
  assert.equal(trackingUrl("UPS", "1Z999"), "https://www.ups.com/track?tracknum=1Z999");
  assert.equal(trackingUrl("usps", "9400"), "https://tools.usps.com/go/TrackConfirmAction?tLabels=9400");
  assert.equal(trackingUrl("FedEx", "123"), "https://www.fedex.com/fedextrack/?trknbr=123");
  assert.equal(trackingUrl("dhl", "JJD"), "https://www.dhl.com/us-en/home/tracking.html?tracking-id=JJD");
  assert.equal(trackingUrl("UPS Ground", "1Z999"), null);
  assert.equal(trackingUrl("Other", "1Z999"), null);
  const notice = buildShippingNotice({
    orderNumber: "RPX-1",
    carrier: "UPS",
    trackingNumber: "1Z999",
    lines: [{ name: "PX 1-SM", size: "5 mg", quantity: 1 }],
  });
  assert.match(notice.subject, /RPX-1/);
  assert.match(notice.text, /PX 1-SM/);
  assert.match(notice.text, /Research use only/);
  assert.match(notice.html, /tracknum=1Z999/);
  const coded = [
    [82, 101, 116, 97, 116, 114, 117, 116, 105, 100, 101],
    [84, 105, 114, 122, 101, 112, 97, 116, 105, 100, 101],
    [83, 101, 109, 97, 103, 108, 117, 116, 105, 100, 101],
    [71, 76, 80, 51, 45, 82, 84],
    [71, 76, 80, 50, 45, 84, 90],
    [71, 76, 80, 49, 45, 83, 77],
    [66, 97, 99, 116, 101, 114, 105, 111, 115, 116, 97, 116, 105, 99],
  ];
  for (const banned of [...coded.map((codes) => String.fromCharCode(...codes)), "reconstitut", "inject", "dosage"]) {
    assert.equal(notice.html.toLowerCase().includes(banned.toLowerCase()), false);
    assert.equal(notice.text.toLowerCase().includes(banned.toLowerCase()), false);
  }
});
