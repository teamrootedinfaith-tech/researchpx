export type InquiryDraft = {
  email: string;
  name: string;
  topic: string;
  reference: string;
  question: string;
};

export type InquiryMessage = {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo: string;
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function text(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

export function validateInquiry(input: unknown, topics: readonly string[]) {
  if (!input || typeof input !== "object") return { ok: false as const, error: "Enter a valid email." };
  const raw = input as Record<string, unknown>;
  const email = text(raw.email);
  const name = text(raw.name);
  const topic = text(raw.topic);
  const reference = text(raw.reference);
  const question = text(raw.question);
  if (!email || email.length > 254 || /[\r\n]/.test(email) || !emailPattern.test(email)) {
    return { ok: false as const, error: "Enter a valid email." };
  }
  if (name.length > 80) return { ok: false as const, error: "Name is too long." };
  if (!topics.includes(topic)) return { ok: false as const, error: "Choose a topic." };
  if (reference.length > 120) return { ok: false as const, error: "Reference is too long." };
  if (!question) return { ok: false as const, error: "Enter a question." };
  if (question.length > 1600) return { ok: false as const, error: "Question is too long." };
  return { ok: true as const, value: { email, name, topic, reference, question } };
}

function escapeHtml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export function buildInquiryMessage(value: InquiryDraft, to: string): InquiryMessage {
  const subject = `ResearchPX inquiry: ${value.topic}`;
  const body = [`Name: ${value.name || "—"}`, `Email: ${value.email}`, `Topic: ${value.topic}`, `Reference: ${value.reference || "—"}`, "", value.question].join("\n");
  return {
    to,
    subject,
    text: body,
    html: `<div style="font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.5;color:#14342f;white-space:pre-wrap;">${escapeHtml(body)}</div>`,
    replyTo: value.email,
  };
}

export async function deliverInquiry(
  value: InquiryDraft,
  options: {
    to: string;
    configured: boolean;
    send: (message: InquiryMessage) => Promise<{ sent: boolean }>;
  },
) {
  const to = options.to.trim();
  if (!to || !options.configured) return { sent: false as const };
  try {
    const result = await options.send(buildInquiryMessage(value, to));
    if (!result.sent) return { sent: false as const };
    return { sent: true as const };
  } catch {
    return { sent: false as const };
  }
}
