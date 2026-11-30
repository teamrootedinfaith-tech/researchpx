import assert from "node:assert/strict";
import { test } from "node:test";
import { buildInquiryMessage, deliverInquiry, validateInquiry } from "./inquiry-mail.ts";

const topics = ["Product question", "Delivery question"];

const draft = {
  email: "lab@example.com",
  name: "Ada",
  topic: "Product question",
  reference: "GHK-Cu 50 mg",
  question: "Is the 50 mg size in stock?",
};

test("inquiry validation requires a real email and a question", () => {
  assert.equal(validateInquiry({ email: "not-an-email", topic: topics[0], question: "Hello" }, topics).ok, false);
  assert.equal(validateInquiry({ email: "a@b.co", topic: "Other", question: "Hello" }, topics).ok, false);
  assert.equal(validateInquiry({ email: "a@b.co", topic: topics[0], question: "  " }, topics).ok, false);
  const parsed = validateInquiry({ email: " A@B.co ", name: " Ada ", topic: topics[0], reference: " lot ", question: " Hello " }, topics);
  assert.equal(parsed.ok, true);
  if (parsed.ok) {
    assert.equal(parsed.value.email, "A@B.co");
    assert.equal(parsed.value.name, "Ada");
    assert.equal(parsed.value.question, "Hello");
  }
});

test("a help inquiry is not sent when email is not configured", async () => {
  let called = false;
  const result = await deliverInquiry(draft, {
    to: "contact@researchpx.com",
    configured: false,
    send: async () => {
      called = true;
      return { sent: true };
    },
  });
  assert.equal(result.sent, false);
  assert.equal(called, false);
});

test("a configured help inquiry replies to the customer and reports provider failure", async () => {
  const sent: unknown[] = [];
  const ok = await deliverInquiry(draft, {
    to: "contact@researchpx.com",
    configured: true,
    send: async (message) => {
      sent.push(message);
      return { sent: true };
    },
  });
  assert.equal(ok.sent, true);
  const message = buildInquiryMessage(draft, "contact@researchpx.com");
  assert.equal(message.subject, "ResearchPX inquiry: Product question");
  assert.equal(message.replyTo, "lab@example.com");
  assert.equal(message.to, "contact@researchpx.com");
  assert.match(message.text, /Ada/);
  assert.match(message.text, /Is the 50 mg size in stock/);
  assert.deepEqual(sent[0], message);

  const failed = await deliverInquiry(draft, {
    to: "contact@researchpx.com",
    configured: true,
    send: async () => ({ sent: false }),
  });
  assert.equal(failed.sent, false);

  const thrown = await deliverInquiry(draft, {
    to: "contact@researchpx.com",
    configured: true,
    send: async () => {
      throw new Error("resend down");
    },
  });
  assert.equal(thrown.sent, false);
});
