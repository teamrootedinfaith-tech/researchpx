"use server";

import { inquiryTopics, site } from "@/config";
import { emailConfigured, sendTransactionalEmail } from "@/lib/email";
import { deliverInquiry, validateInquiry } from "@/lib/inquiry-mail";

export async function sendHelpInquiry(input: unknown) {
  const parsed = validateInquiry(input, inquiryTopics);
  if (!parsed.ok) return { ok: false as const, error: parsed.error };
  const result = await deliverInquiry(parsed.value, {
    to: site.supportEmail,
    configured: emailConfigured(),
    send: (message) => sendTransactionalEmail(message),
  });
  if (!result.sent) return { ok: false as const, error: "The message was not sent." };
  return { ok: true as const };
}
