import assert from "node:assert/strict";
import { test } from "node:test";
import { buildXConversionBody, conversionIdentifiers, hashEmail, hashPhone, sha256Hex } from "./x-conversions.ts";

test("email and phone are normalized before hashing", () => {
  assert.equal(hashEmail("  A@B.com "), sha256Hex("a@b.com"));
  assert.equal(hashPhone("(555) 123-4567"), sha256Hex("+15551234567"));
  assert.equal(hashPhone("not a phone"), "");
});

test("a conversion needs one real identifier", () => {
  assert.equal(conversionIdentifiers({}), null);
  assert.equal(conversionIdentifiers({ ipAddress: "1.2.3.4" }), null);
  const click = conversionIdentifiers({ twclid: "abc" });
  assert.deepEqual(click, { twclid: "abc" });
  const network = conversionIdentifiers({ ipAddress: "1.2.3.4", userAgent: "agent" });
  assert.deepEqual(network, { ip_address: "1.2.3.4", user_agent: "agent" });
});

test("the payload keeps the conversion id and event id", () => {
  const body = buildXConversionBody({
    eventId: "event-id",
    conversionId: "RPX-1",
    eventSourceUrl: "https://researchpx.com/checkout/",
    conversionTime: "2026-12-19T00:00:00.000Z",
    identifiers: { email: "a@b.com" },
  });
  assert.equal(body?.conversions.length, 1);
  assert.equal(body?.conversions[0].event_id, "event-id");
  assert.equal(body?.conversions[0].conversion_id, "RPX-1");
  assert.equal(body?.conversions[0].identifiers[0].hashed_email, sha256Hex("a@b.com"));
});
